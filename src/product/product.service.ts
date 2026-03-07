import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { BreadcrumbItem } from 'src/types/breadcrumb.type'
import { generateUniqueSlug } from 'src/utils/generate-unique-slug'

import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto'
import { ReorderProductDto } from './dto/reorder-product.dto'
import {
	ProductWithPromotions,
	PromotionData
} from './types/product-promotion.type'
import { ProductWithTranslations } from './types/product-with-translations.type'

@Injectable()
export class ProductService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService
	) {}

	async getAllProductsForАdmin(
		storeId: string,
		userId: string,
		lang: string,
		page = 1,
		limit = 10
	) {
		const skip = (page - 1) * limit

		await this.validateStore(storeId, lang)

		const products = await this.prisma.product.findMany({
			where: {
				storeId,
				store: {
					OR: [{ ownerId: userId }, { staffs: { some: { userId } } }]
				}
			},
			include: {
				translations: true,
				seo: true,
				category: true,
				bundleItemsAsBundle: true,
				bundleItemsAsProduct: true
			},
			skip,
			take: limit,
			orderBy: { order: 'desc' }
		})

		const data = await this.findProductsWithMedia(products)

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

	async getAllProductsForUser(
		storeId: string,
		lang: string,
		page = 1,
		limit = 10
	) {
		const skip = (page - 1) * limit

		const store = await this.validateStore(storeId, lang)

		const currencyId = store.baseCurrencyId!

		const products = await this.prisma.product.findMany({
			where: { storeId },
			include: {
				prices: { where: { currencyId } },
				translations: { where: { language: mapLanguage(lang) } },
				bundleItemsAsBundle: true,
				bundleItemsAsProduct: true,
				seo: { where: { language: mapLanguage(lang) } },
				category: {
					where: {
						translations: { some: { language: mapLanguage(lang) } },
						seo: { some: { language: mapLanguage(lang) } }
					}
				},
				productVariants: true
			},
			skip,
			take: limit,
			orderBy: { order: 'desc' }
		})

		const data = await this.findProductsWithMedia(products)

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

		const products = await this.prisma.product.findMany({
			where: {
				storeId,
				translations: { some: { language: mapLanguage(lang) } },
				isActive: true
			},
			include: { translations: true }
		})

		const map = new Map(products.map(p => [p.id, p]))
		const current = map.get(productId)

		if (!current) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		const breadcrumbs: BreadcrumbItem[] = []
		const currentTranslation = current.translations.find(
			t => t.language === mapLanguage(lang)
		)

		breadcrumbs.push({
			id: current.id,
			title: currentTranslation?.title ?? '',
			slug: currentTranslation?.slug ?? ''
		})

		return breadcrumbs
	}

	async getByIdForAdmin(productId: string, storeId: string, lang: string) {
		const store = await this.validateStore(storeId, lang)

		const currencyId = store.baseCurrencyId!

		const product = (await this.prisma.product.findFirst({
			where: {
				id: productId
			},
			include: {
				store: true,
				category: true,
				color: true,

				prices: {
					where: { currencyId }
				},

				translations: true,
				seo: true,
				bundleItemsAsBundle: true,
				bundleItemsAsProduct: true,

				productVariants: {
					include: {
						productPromotionItems: {
							include: { promotion: true }
						}
					}
				},

				reviews: {
					orderBy: { createdAt: 'desc' }
				},

				promotions: true,

				relatedFrom: {
					select: {
						relatedId: true
					}
				},

				productPromotionItems: {
					include: { promotion: true, variant: true }
				}
			}
		})) as ProductWithPromotions | null

		if (!product) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		const basePrice: number = product.prices[0]?.price ?? 0

		const activePromotions: PromotionData[] = [
			...(product.promotions || []),
			...(product.productPromotionItems?.map(p => p.promotion) || []),
			...product.productVariants.flatMap(
				v => v.productPromotionItems?.map(p => p.promotion) || []
			)
		].filter(
			promo =>
				promo.isActive && (!promo.endsAt || promo.endsAt > new Date())
		)

		const discount = activePromotions.reduce((max, promo) => {
			let value = 0
			if (promo.type === 'PERCENT')
				value = (basePrice * promo.value) / 100
			if (promo.type === 'FIXED') value = promo.value
			return Math.max(max, value)
		}, 0)

		const finalPrice = basePrice - discount

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: productId,
				objectType: 'PRODUCT'
			},
			include: {
				translations: true,
				microdata: true
			},
			orderBy: {
				order: 'asc'
			}
		})

		return {
			...product,
			medias,
			price: finalPrice,
			discount,
			currency: currencyId
		}
	}

	async getByIdForUser(productId: string, storeId: string, lang: string) {
		const store = await this.validateStore(storeId, lang)

		const currencyId = store.baseCurrencyId!

		const product = (await this.prisma.product.findFirst({
			where: {
				id: productId,
				isActive: true,
				storeId
			},
			include: {
				store: true,
				category: true,
				color: true,
				bundleItemsAsBundle: true,
				bundleItemsAsProduct: true,

				prices: {
					where: { currencyId }
				},

				translations: { where: { language: mapLanguage(lang) } },
				seo: { where: { language: mapLanguage(lang) } },

				productVariants: {
					include: {
						productPromotionItems: {
							include: { promotion: true }
						}
					}
				},

				reviews: {
					orderBy: { createdAt: 'desc' }
				},

				promotions: true,

				relatedFrom: {
					select: {
						relatedId: true
					}
				},

				productPromotionItems: {
					include: { promotion: true, variant: true }
				}
			}
		})) as ProductWithPromotions | null

		if (!product) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		const basePrice: number = product.prices[0]?.price ?? 0

		const activePromotions: PromotionData[] = [
			...(product.promotions || []),
			...(product.productPromotionItems?.map(p => p.promotion) || []),
			...product.productVariants.flatMap(
				v => v.productPromotionItems?.map(p => p.promotion) || []
			)
		].filter(
			promo =>
				promo.isActive && (!promo.endsAt || promo.endsAt > new Date())
		)

		const discount = activePromotions.reduce((max, promo) => {
			let value = 0
			if (promo.type === 'PERCENT')
				value = (basePrice * promo.value) / 100
			if (promo.type === 'FIXED') value = promo.value
			return Math.max(max, value)
		}, 0)

		const finalPrice = basePrice - discount

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: productId,
				objectType: 'PRODUCT'
			},
			include: {
				translations: { where: { language: mapLanguage(lang) } },
				microdata: true
			},
			orderBy: {
				order: 'asc'
			}
		})

		return {
			...product,
			medias,
			price: finalPrice,
			discount,
			currency: currencyId
		}
	}

	async createProduct(
		storeId: string,
		userId: string,
		dto: CreateProductDto,
		lang: string
	) {
		const store = await this.prisma.store.findUnique({
			where: {
				id: storeId,
				staffs: { some: { userId } }
			}
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		const {
			translations,
			prices,
			variants,
			relatedProductIds,
			promotionItems,
			...productData
		} = dto

		const slugs = await generateUniqueSlug(
			dto.translations.map(t => t.title),
			this.prisma
		)

		const product = await this.prisma.product.create({
			data: {
				storeId,
				...productData,

				translations: {
					create: translations?.map((t, i) => ({
						language: t.language,
						title: t.title,
						slug: slugs[i],
						description: t.description,
						storeId: storeId
					}))
				},

				prices: {
					create: prices?.map(p => ({
						storeId,
						currencyId: p.currencyId,
						type: p.type,
						amount: p.amount
					}))
				},

				productVariants: {
					create: variants?.map(v => ({
						sizeId: v.sizeId,
						colorId: v.colorId,
						stock: v.stock
					}))
				},

				productPromotionItems: {
					create: promotionItems?.map(p => ({
						promotionId: p.promotionId,
						productVariantId: p.variantId,
						minQuantity: p.minQuantity,
						validFrom: p.validFrom,
						validTo: p.validTo
					}))
				}
			},
			include: {
				translations: true,
				prices: true,
				productVariants: true,
				productPromotionItems: true
			}
		})

		if (relatedProductIds?.length) {
			await this.prisma.relatedProduct.createMany({
				data: relatedProductIds.map(relatedId => ({
					productId: product.id,
					relatedId,
					type: 'SIMILAR'
				}))
			})
		}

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

		const {
			translations,
			prices,
			variants,
			relatedProductIds,
			promotionItems,
			...productData
		} = dto

		await this.validateProduct(storeId, productId, userId, lang)

		await this.prisma.product.update({
			where: {
				id: productId,
				storeId
			},
			data: {
				...productData
			},
			include: {
				translations: true,
				prices: true,
				productVariants: true,
				productPromotionItems: true,
				relatedFrom: true,
				relatedTo: true
			}
		})

		if (translations?.length) {
			for (let i = 0; i < translations.length; i++) {
				const t = translations[i]

				const slugs = await generateUniqueSlug(
					translations.map(t => t.title),
					this.prisma
				)

				await this.prisma.productTranslation.upsert({
					where: {
						productId_language: {
							productId,
							language: t.language
						}
					},
					update: {
						title: t.title,
						description: t.description
					},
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

		if (prices?.length) {
			for (const p of prices) {
				await this.prisma.productPrice.upsert({
					where: {
						productId_storeId_currencyId_type: {
							storeId,
							productId,
							currencyId: p.currencyId,
							type: p.type
						}
					},
					update: { amount: p.amount },
					create: {
						productId,
						storeId,
						currencyId: p.currencyId,
						type: p.type,
						amount: p.amount
					}
				})
			}
		}

		if (variants) {
			await this.prisma.productVariant.deleteMany({
				where: { productId }
			})
			await this.prisma.productVariant.createMany({
				data: variants.map(v => ({
					productId,
					sizeId: v.sizeId,
					colorId: v.colorId,
					stock: v.stock
				}))
			})
		}

		if (promotionItems) {
			await this.prisma.productPromotionItem.deleteMany({
				where: { productId }
			})
			await this.prisma.productPromotionItem.createMany({
				data: promotionItems.map(p => ({
					productId,
					productVariantId: p.variantId,
					promotionId: p.promotionId,
					minQuantity: p.minQuantity,
					validFrom: p.validFrom,
					validTo: p.validTo
				}))
			})
		}

		if (relatedProductIds) {
			await this.prisma.relatedProduct.deleteMany({
				where: { productId }
			})

			if (relatedProductIds.length) {
				await this.prisma.relatedProduct.createMany({
					data: relatedProductIds.map(relatedId => ({
						productId,
						relatedId,
						type: 'SIMILAR'
					}))
				})
			}
		}

		return this.prisma.product.findUnique({
			where: { id: productId },
			include: {
				translations: true,
				prices: true,
				productVariants: true,
				productPromotionItems: true,
				relatedFrom: true,
				relatedTo: true
			}
		})
	}

	async reorder(
		storeId: string,
		dto: ReorderProductDto,
		lang: string = 'en'
	) {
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

			for (let i = 0; i < ids.length; i++) {
				await tx.product.update({
					where: { id: ids[i] },
					data: { order: i + 1 }
				})
			}
		})
	}

	async delete(
		storeId: string,
		productId: string,
		userId: string,
		lang: string
	) {
		await this.validateStore(storeId, lang)

		const medias = await this.mediaService.findByObjectId(productId)

		if (medias.length > 0) {
			await this.mediaService.deleteByObjectId(productId)
		}

		await this.validateProduct(storeId, productId, userId, lang)

		return this.prisma.product.delete({
			where: { id: productId }
		})
	}

	private async validateStore(storeId: string, lang: string) {
		const store = await this.prisma.store.findUnique({
			where: { id: storeId }
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		return store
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

		return product
	}

	private async findProductsWithMedia(products: ProductWithTranslations[]) {
		const productIds = products.map(s => s.id)
		const medias = await this.prisma.media.findMany({
			where: {
				objectId: { in: productIds },
				objectType: 'PRODUCT'
			}
		})

		const previewMap = new Map<string, (typeof medias)[number]>()

		for (const m of medias) {
			if (!previewMap.has(m.objectId)) {
				previewMap.set(m.objectId, m)
			}
		}

		const productsWithPreview = products.map(productIds => ({
			...productIds,
			preview: previewMap.get(productIds.id) ?? null
		}))

		return productsWithPreview
	}
}
