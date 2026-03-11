import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import {
	BundleItem,
	type Category,
	type CategoryTranslation,
	Media,
	type Prisma,
	type Product,
	type ProductTranslation,
	type Promotion,
	type PromotionAction
} from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { BreadcrumbItem } from 'src/types/breadcrumb.type'
import { buildBreadcrumbs } from 'src/utils/build-breadcrumbs.util'
import { generateUniqueSlug } from 'src/utils/generate-unique-slug'

import {
	CreateProductDto,
	ProductAttributeDto,
	ProductPriceDto,
	ProductTranslationDto,
	ProductVariantDto,
	UpdateProductDto
} from './dto/create-product.dto'
import { ReorderProductDto } from './dto/reorder-product.dto'
import { productAdminInclude } from './includes/product-admin.include'
import { productBreadcrumbsInclude } from './includes/product-breadcrumbs.include'
import { productCatalogInclude } from './includes/product-catalog.include'
import { productUserInclude } from './includes/product-user.include'
import {
	ProductCatalogPayload,
	ProductCatalogWithPromotions,
	ProductPayload,
	ProductVariantPayload
} from './types/includes.type'
import { calculatePriceWithPromotions } from './utils/calculate-price-with-promotion'

@Injectable()
export class ProductService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService
	) {}
	async getAllProducts(storeId: string, lang: string, page = 1, limit = 10) {
		const skip = (page - 1) * limit

		const store = await this.validateStore(storeId, lang)

		const currencyId = store.baseCurrencyId!

		const products = await this.prisma.product.findMany({
			where: { storeId },
			include: productCatalogInclude(lang, currencyId),
			skip,
			take: limit,
			orderBy: { order: 'asc' }
		})

		products.forEach((product: ProductCatalogPayload) => {
			this.sortProductAttribute(product)
		})

		const productsWithPromotions =
			await this.getProductsWithPromotion(products)

		const data = productsWithPromotions.map(product => {
			const prices = product.productVariants
				.flatMap(v => v.prices)
				.map(p => Number(p.amount))

			const minPrice = prices.length ? Math.min(...prices) : null

			return {
				slug: product.translations[0].slug,
				name: product.translations[0].title,
				variants: product.productVariants,
				minPrice
			}
		})

		const total = await this.prisma.product.count({
			where: { storeId }
		})

		return {
			data,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	async getProductWithBreadcrumbs(
		storeId: string,
		productId: string,
		lang: string
	): Promise<BreadcrumbItem[]> {
		await this.validateStore(storeId, lang)

		const product = (await this.prisma.product.findUnique({
			where: { id: productId },
			include: productBreadcrumbsInclude(lang)
		})) as Product & {
			translations: ProductTranslation[]
			category:
				| (Category & {
						translations: CategoryTranslation[]
						parent:
							| (Category & {
									translations: CategoryTranslation[]
							  })
							| null
				  })
				| null
		}

		if (!product) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		const breadcrumbs: BreadcrumbItem[] = [
			...buildBreadcrumbs(product.category ?? null, lang),
			{
				id: product.id,
				title:
					product.translations.find(
						t => t.language === mapLanguage(lang)
					)?.title ?? '',
				slug:
					product.translations.find(
						t => t.language === mapLanguage(lang)
					)?.slug ?? ''
			}
		]

		return breadcrumbs
	}

	async getByIdForAdmin(
		productId: string,
		storeId: string,
		userId: string,
		lang: string
	) {
		const product = await this.prisma.product.findUnique({
			where: {
				id: productId
			},
			include: productAdminInclude
		})

		await this.validateProduct(storeId, productId, userId, lang)

		if (product) {
			this.sortProductAttribute(product)

			return await this.getProductWithPromotion(product)
		}
	}

	async getProductPageForUser(
		storeId: string,
		productId: string,
		lang: string
	) {
		const store = await this.validateStore(storeId, lang)
		const currencyId = store.baseCurrencyId!

		const product = await this.prisma.product.findUnique({
			where: { id: productId },
			include: productUserInclude(lang, currencyId)
		})

		if (!product) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		this.sortProductAttribute(product)

		const productWithPromotion = await this.getProductWithPromotion(product)

		const variants = productWithPromotion.productVariants.map(v => ({
			id: v.id,
			stock: v.stock,
			prices: v.prices.map(p => Number(p.amount)),
			attributes: v.attributes.map(a => {
				let value: string | null = null

				if (a.attributeValue) {
					value =
						a.attributeValue.translations[0]?.label ||
						a.attributeValue.value
				} else if (a.productAttribute) {
					value =
						a.productAttribute.valueText ??
						(a.productAttribute.valueNumber != null
							? a.productAttribute.valueNumber.toString()
							: null) ??
						(a.productAttribute.valueBoolean != null
							? a.productAttribute.valueBoolean.toString()
							: null)
				}

				return {
					name:
						a.attributeValue?.translations[0].label ||
						a.productAttribute?.attribute?.translations[0]?.name ||
						null,
					value
				}
			})
		}))

		const images = productWithPromotion.media

		const attributes = product.attributes.map(a => ({
			name: a.attribute.translations[0]?.name || null,
			values: [
				a.attributeValue?.translations[0]?.label ||
					a.attributeValue?.value ||
					a.valueText ||
					a.valueNumber?.toString() ||
					a.valueBoolean?.toString() ||
					null
			].filter(v => v !== null)
		}))

		const reviews = await this.prisma.review.findMany({
			where: { productId: product.id },
			orderBy: { createdAt: 'desc' },
			take: 20
		})

		let bundleItems: (BundleItem & {
			product: { translations: ProductTranslation[] }
		})[] = []

		if (product.isBundle) {
			bundleItems = await this.prisma.bundleItem.findMany({
				where: { bundleId: product.id },
				include: {
					product: {
						include: {
							translations: {
								where: { language: mapLanguage(lang) }
							}
						}
					}
				}
			})
		}

		return {
			slug: product.translations[0]?.slug,
			name: product.translations[0]?.title,
			description: product.translations[0]?.description || null,
			images,
			seo: product.seo || [],
			category: product.category || null,
			variants,
			attributes,
			reviews,
			bundleItems,
			productGroup: productWithPromotion.productGroup
		}
	}

	async createProduct(
		storeId: string,
		userId: string,
		dto: CreateProductDto,
		lang: string
	) {
		await this.validateStoreByCreateEdit(storeId, userId, lang)

		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		const {
			groupId,
			translations,
			variants,
			relatedProductIds,
			attributes,
			...productData
		} = dto
		const product = await this.prisma.product.create({
			data: { storeId, ...productData },
			include: { translations: true, productVariants: true }
		})

		await this.upsertTranslations(product.id, storeId, translations)
		if (attributes) await this.upsertAttributes(product.id, attributes)
		if (variants) await this.handleVariants(storeId, product.id, variants)
		if (groupId) await this.handleProductGroup(storeId, product.id, groupId)
		if (relatedProductIds)
			await this.handleRelatedProducts(product.id, relatedProductIds)

		return product
	}

	async updateProduct(
		productId: string,
		storeId: string,
		userId: string,
		dto: UpdateProductDto,
		lang: string
	) {
		await this.validateStore(storeId, lang)
		await this.validateProduct(storeId, productId, userId, lang)

		const {
			groupId,
			translations,
			variants,
			relatedProductIds,
			attributes,
			...productData
		} = dto

		if (Object.keys(productData).length) {
			await this.prisma.product.update({
				where: { id: productId },
				data: { ...productData }
			})
		}

		if (translations)
			await this.upsertTranslations(productId, storeId, translations)
		if (attributes) await this.upsertAttributes(productId, attributes)
		if (variants) {
			await this.handleVariants(storeId, productId, variants)

			for (const v of variants) {
				if (v.prices?.length) {
					await this.upsertPricesBulk(
						v.variantId,
						storeId,
						productId,
						v.prices
					)
				}
				if (v.attributes?.length) {
					await this.upsertVariantAttributes(
						v.variantId,
						v.attributes
					)
				}
			}
		}
		if (groupId) await this.handleProductGroup(storeId, productId, groupId)
		if (relatedProductIds)
			await this.handleRelatedProducts(productId, relatedProductIds)

		return this.prisma.product.findUnique({
			where: { id: productId },
			include: {
				translations: true,
				productVariants: true,
				relatedFrom: true,
				relatedTo: true
			}
		})
	}

	async reorder(
		storeId: string,
		userId: string,
		dto: ReorderProductDto,
		lang: string = 'en'
	) {
		await this.validateStoreByCreateEdit(storeId, userId, lang)

		const { ids } = dto
		return this.prisma.$transaction(async tx => {
			const count = await tx.product.count({
				where: {
					storeId,
					id: { in: ids }
				}
			})

			if (count !== ids.length) {
				const message = this.messageService.notFound(
					'invalid-list',
					lang
				)
				throw new NotFoundException(message)
			}

			await Promise.all(
				ids.map((id, index) =>
					tx.product.update({
						where: { id },
						data: { order: index + 1 }
					})
				)
			)
		})
	}

	async delete(
		storeId: string,
		productId: string,
		userId: string,
		lang: string
	) {
		await this.validateStore(storeId, lang)
		await this.validateProduct(storeId, productId, userId, lang)

		const medias = await this.mediaService.findByObjectId(productId)

		if (medias.length > 0) {
			await this.mediaService.deleteByObjectId(productId)
		}

		return this.prisma.product.delete({
			where: { id: productId }
		})
	}

	async validateStore(storeId: string, lang: string) {
		const store = await this.prisma.store.findUnique({
			where: { id: storeId },
			include: {
				staffs: true
			}
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		return store
	}

	private async validateStoreByCreateEdit(
		storeId: string,
		userId: string,
		lang: string
	) {
		const store = await this.validateStore(storeId, lang)

		const isOwner = store.ownerId === userId
		const isStaff = store.staffs.some(staff => staff.userId === userId)

		if (!isOwner && !isStaff) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}
	}

	private async validateProduct(
		storeId: string,
		productId: string,
		userId: string,
		lang: string
	) {
		const product = await this.prisma.product.findFirst({
			where: {
				id: productId,
				storeId,
				store: {
					OR: [{ ownerId: userId }, { staffs: { some: { userId } } }]
				}
			}
		})

		if (!product) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}
	}

	private async getProductsWithPromotion(
		products: ProductCatalogPayload[]
	): Promise<ProductCatalogWithPromotions[]> {
		const productIds = products.map(p => p.id)

		const promotionTargets = await this.prisma.promotionTarget.findMany({
			where: {
				type: 'PRODUCT',
				entityId: { in: productIds }
			},
			include: {
				promotion: { include: { actions: true } }
			}
		})

		const promotionsByProductId = promotionTargets.reduce(
			(acc, pt) => {
				if (!acc[pt.entityId]) acc[pt.entityId] = []
				acc[pt.entityId].push(pt.promotion)
				return acc
			},
			{} as Record<string, (Promotion & { actions: PromotionAction[] })[]>
		)

		const productsWithPromotions = products.map(product => {
			const productPromotions = promotionsByProductId[product.id] || []

			const variants = product.productVariants.map(
				(variant: ProductVariantPayload) => {
					const basePrice =
						variant.prices?.[0]?.amount?.toNumber?.() ?? 0

					const { finalPrice, discount } =
						calculatePriceWithPromotions(
							basePrice,
							productPromotions
						)

					return {
						...variant,
						basePrice,
						finalPrice,
						discount
					}
				}
			)

			return {
				...product,
				translations: product.translations,
				productVariants: variants
			}
		})

		const data = await this.findProductsWithMedia(productsWithPromotions)

		return data as ProductCatalogWithPromotions[]
	}

	async getProductWithPromotion<T extends ProductPayload>(
		product: T
	): Promise<
		T & { productVariants: typeof product.productVariants; media: Media[] }
	> {
		const promotionTargets = await this.prisma.promotionTarget.findMany({
			where: {
				type: 'PRODUCT',
				entityId: product.id
			},
			include: {
				promotion: { include: { actions: true } }
			}
		})

		const productPromotions = promotionTargets.map(pt => pt.promotion)

		const variants = product.productVariants.map(
			(variant: ProductVariantPayload) => {
				const basePrice = variant.prices?.[0]?.amount?.toNumber?.() ?? 0

				const { finalPrice, discount } = calculatePriceWithPromotions(
					basePrice,
					productPromotions
				)

				return {
					...variant,
					basePrice,
					finalPrice,
					discount
				}
			}
		)

		const productWithPromotions = {
			...product,
			productVariants: variants
		}

		const data = await this.findProductsWithMedia([productWithPromotions])

		return data[0] as typeof productWithPromotions & {
			productVariants: typeof product.productVariants
			media: Media[]
		}
	}

	private async findProductsWithMedia<T extends { id: string }>(
		products: T[]
	): Promise<(T & { media: Media[] })[]> {
		const productIds = products.map(p => p.id)

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: { in: productIds },
				objectType: 'PRODUCT'
			},
			orderBy: {
				order: 'asc'
			}
		})

		const mediaMap = medias.reduce(
			(acc, media) => {
				if (!acc[media.objectId]) acc[media.objectId] = []
				acc[media.objectId].push(media)
				return acc
			},
			{} as Record<string, Media[]>
		)

		return products.map(product => ({
			...product,
			media: mediaMap[product.id] ?? []
		}))
	}

	private async upsertTranslations(
		productId: string,
		storeId: string,
		translations: ProductTranslationDto[]
	) {
		if (!translations?.length) return
		const slugs = await generateUniqueSlug(
			translations.map(t => t.title),
			this.prisma
		)
		for (let i = 0; i < translations.length; i++) {
			const t = translations[i]
			await this.prisma.productTranslation.upsert({
				where: {
					productId_language: { productId, language: t.language }
				},
				update: { title: t.title, description: t.description },
				create: {
					productId,
					storeId,
					language: t.language,
					title: t.title,
					description: t.description,
					slug: slugs[i]
				}
			})
		}
	}

	private async upsertPricesBulk(
		variantId: string,
		storeId: string,
		productId: string,
		prices: ProductPriceDto[]
	) {
		for (const p of prices) {
			await this.prisma.productPrice.upsert({
				where: {
					variantId_storeId_currencyId_type: {
						variantId,
						storeId,
						currencyId: p.currencyId,
						type: p.type
					}
				},
				update: { amount: p.amount },
				create: {
					variantId,
					storeId,
					currencyId: p.currencyId,
					type: p.type,
					amount: p.amount
				}
			})
		}

		const aggregateResult = await this.prisma.productPrice.aggregate({
			where: { variant: { productId } },
			_min: { amount: true }
		})

		const minAmount: number | null = aggregateResult._min.amount
			? Number(aggregateResult._min.amount)
			: null

		await this.prisma.product.update({
			where: { id: productId },
			data: { basePrice: minAmount }
		})
	}

	private async upsertVariantAttributes(
		variantId: string,
		attributes: ProductAttributeDto[]
	) {
		for (const attr of attributes) {
			await this.prisma.productVariantAttribute.upsert({
				where: {
					productVariantId_attributeValueId: {
						productVariantId: variantId,
						attributeValueId: attr.attributeValueId ?? ''
					}
				},
				update: {
					attributeValueId: attr.attributeValueId || undefined
				},
				create: {
					productVariantId: variantId,
					productAttributeId: attr.attributeId,
					attributeValueId: attr.attributeValueId!
				}
			})
		}
	}

	private async upsertAttributes(
		productId: string,
		attributes: ProductAttributeDto[]
	) {
		if (!attributes?.length) return
		for (const attr of attributes) {
			await this.prisma.productAttribute.upsert({
				where: {
					productId_attributeId: {
						productId,
						attributeId: attr.attributeId
					}
				},
				update: {
					attributeValueId: attr.attributeValueId ?? null,
					valueText: attr.valueText ?? null,
					valueNumber: attr.valueNumber ?? null,
					valueBoolean: attr.valueBoolean ?? null
				},
				create: {
					productId,
					attributeId: attr.attributeId,
					attributeValueId: attr.attributeValueId ?? null,
					valueText: attr.valueText ?? null,
					valueNumber: attr.valueNumber ?? null,
					valueBoolean: attr.valueBoolean ?? null
				}
			})
		}
	}

	private async handleProductGroup(
		storeId: string,
		productId: string,
		groupId?: string
	) {
		if (!groupId) return
		const group = await this.prisma.productGroup.findUnique({
			where: { id: groupId },
			include: { products: true }
		})
		if (group) {
			if (!group.products.some(p => p.id === productId)) {
				await this.prisma.productGroup.update({
					where: { id: groupId },
					data: { products: { connect: [{ id: productId }] } }
				})
			}
		} else {
			await this.prisma.productGroup.create({
				data: { storeId, products: { connect: [{ id: productId }] } }
			})
		}
	}

	private async handleRelatedProducts(
		productId: string,
		relatedProductIds: string[]
	) {
		if (!relatedProductIds?.length) return
		await this.prisma.relatedProduct.deleteMany({ where: { productId } })
		await this.prisma.relatedProduct.createMany({
			data: relatedProductIds.map(relatedId => ({
				productId,
				relatedId,
				type: 'SIMILAR'
			})),
			skipDuplicates: true
		})
	}

	private async handleVariants(
		storeId: string,
		productId: string,
		variants: ProductVariantDto[]
	) {
		if (!variants?.length) return

		await this.prisma.$transaction(async tx => {
			const existingVariants = await tx.productVariant.findMany({
				where: { productId },
				select: { id: true }
			})

			if (existingVariants.length) {
				const variantIds = existingVariants.map(v => v.id)
				await tx.productVariantAttribute.deleteMany({
					where: { productVariantId: { in: variantIds } }
				})
				await tx.productVariant.deleteMany({
					where: { id: { in: variantIds } }
				})
			}

			const createdVariants = await Promise.all(
				variants.map(v =>
					tx.productVariant.create({
						data: { productId, stock: v.stock }
					})
				)
			)

			const variantAttrs: Prisma.ProductVariantAttributeCreateManyInput[] =
				[]

			for (let i = 0; i < createdVariants.length; i++) {
				const variant = createdVariants[i]
				const v = variants[i]

				if (!v.attributes?.length) continue

				const existingAttributeIds = await tx.attribute
					.findMany({
						where: {
							id: { in: v.attributes.map(a => a.attributeId) }
						},
						select: { id: true }
					})
					.then(res => res.map(a => a.id))

				v.attributes.forEach(attr => {
					if (
						existingAttributeIds.includes(attr.attributeId) &&
						attr.attributeValueId
					) {
						variantAttrs.push({
							productVariantId: variant.id,
							productAttributeId: attr.attributeId,
							attributeValueId: attr.attributeValueId
						})
					}
				})
			}

			if (variantAttrs.length) {
				await tx.productVariantAttribute.createMany({
					data: variantAttrs
				})
			}

			const priceRecords: Prisma.ProductPriceCreateManyInput[] = []

			for (let i = 0; i < createdVariants.length; i++) {
				const variant = createdVariants[i]
				const v = variants[i]

				if (!v.prices?.length) continue

				v.prices.forEach(p => {
					priceRecords.push({
						variantId: variant.id,
						currencyId: p.currencyId,
						amount: p.amount,
						storeId
					})
				})
			}

			if (priceRecords.length) {
				await tx.productPrice.createMany({ data: priceRecords })
			}
		})
	}

	private sortProductAttribute(
		product: ProductPayload | ProductCatalogPayload
	) {
		if (product.attributes) {
			product.attributes.forEach(attr => {
				const values = attr.attributeValue
				if (values && Array.isArray(values)) {
					const typedValues = values as {
						id: string
						order: number | null
						attributeId: string
						value: string
						label: string | null
					}[]

					typedValues.sort((a, b) => {
						const orderA = a.order ?? 0
						const orderB = b.order ?? 0
						return orderB - orderA
					})
				}
			})
		}
	}
}
