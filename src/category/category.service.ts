import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import {
	Attribute,
	Category,
	CategoryAttribute
} from 'src/generated/prisma/client'
import type { EnumLanguage } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { ProductService } from 'src/product/product.service'
import { buildBreadcrumbs } from 'src/utils/build-breadcrumbs.util'
import { generateUniqueSlug } from 'src/utils/generate-unique-slug'

import { BreadcrumbItem } from '../types/breadcrumb.type'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto'
import { ReorderCategoryDto } from './dto/reorder-category.dto'
import { CategoryWithTranslations } from './types/category-with-translations.type'

@Injectable()
export class CategoryService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService,
		private readonly productSevice: ProductService
	) {}

	async getAllCategoriesForAdmin(storeId: string, lang: string) {
		await this.productSevice.validateStore(storeId, lang)
		const categories = await this.prisma.category.findMany({
			where: { storeId },
			include: {
				translations: true,
				attributes: {
					include: {
						attribute: true
					}
				},
				seo: true,
				parent: true
			}
		})

		if (categories) {
			categories.forEach(category => {
				this.sortCategoryAttribute(category)
			})

			return this.findCategoriesWithMedia(categories)
		}
	}

	async getAllCategoriesForFrontend(storeId: string, lang: string) {
		const categories = await this.prisma.category.findMany({
			where: { storeId },
			include: {
				translations: true,
				seo: true,
				parent: true,
				attributes: {
					include: {
						attribute: {
							include: {
								translations: {
									where: { language: mapLanguage(lang) } //
								}
							}
						}
					}
				}
			}
		})

		if (categories) {
			categories.forEach(category => {
				this.sortCategoryAttribute(category)
			})
		}

		const categoriesWithMedia =
			await this.findCategoriesWithMedia(categories)

		const filteredCategories: CategoryWithTranslations[] =
			categoriesWithMedia.map(cat => ({
				id: cat.id,
				storeId: cat.storeId,
				parentId: cat.parentId,
				createdAt: cat.createdAt,
				updatedAt: cat.updatedAt,
				preview: cat.preview ?? undefined,
				translations: cat.translations
			}))

		return this.buildTree(filteredCategories)
	}

	async getCategoryWithBreadcrumbs(
		categoryId: string,
		storeId: string,
		lang: string
	): Promise<BreadcrumbItem[]> {
		const categories = await this.prisma.category.findMany({
			where: {
				storeId,
				translations: { some: { language: mapLanguage(lang) } }
			},
			include: { translations: true }
		})

		const map = new Map(categories.map(c => [c.id, c]))
		const current = map.get(categoryId)

		if (!current) {
			throw new NotFoundException(
				this.messageService.notFound('category', lang)
			)
		}

		return buildBreadcrumbs(current, lang)
	}
	async getById(categoryId: string, lang: string = 'en') {
		const category = await this.prisma.category.findUnique({
			where: {
				id: categoryId
			},
			include: {
				seo: true,
				translations: true,
				attributes: {
					include: {
						attribute: true
					}
				}
			}
		})

		if (!category) {
			throw new NotFoundException(
				this.messageService.notFound('category', lang)
			)
		}

		this.sortCategoryAttribute(category)

		if (!category) {
			throw new NotFoundException(
				this.messageService.notFound('category', lang)
			)
		}

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: categoryId,
				objectType: 'CATEGORY'
			},
			include: {
				translations: true,
				microdata: true
			},
			orderBy: {
				order: 'asc'
			}
		})

		return { ...category, medias }
	}

	async getByIdForFrontend(categoryId: string, lang: string) {
		const category = await this.getById(categoryId, lang)

		if (!category) {
			throw new NotFoundException(
				this.messageService.notFound('category', lang)
			)
		}

		this.sortCategoryAttribute(category)

		const translation = category.translations.find(
			t => t.language === mapLanguage(lang)
		)

		return {
			...category,
			translation
		}
	}

	async create(storeId: string, dto: CreateCategoryDto, lang: string = 'en') {
		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		if (dto.parentId) {
			const parent = await this.prisma.category.findFirst({
				where: { id: dto.parentId, storeId }
			})

			if (!parent) {
				throw new NotFoundException(
					this.messageService.notFound('parent-category', lang)
				)
			}
		}

		const slugs = await generateUniqueSlug(
			dto.translations.map(t => t.title),
			this.prisma
		)

		return this.prisma.category.create({
			data: {
				storeId,
				order: dto.order ? dto.order : 1,

				translations: dto.translations
					? {
							create: dto.translations.map((t, i) => ({
								storeId,
								language: t.language,
								title: t.title,
								description: t.description,
								slug: slugs[i]
							}))
						}
					: undefined,
				attributes: dto.attributeIds?.length
					? {
							createMany: {
								data: dto.attributeIds.map(attributeId => ({
									attributeId,
									isRequired: false
								}))
							}
						}
					: undefined
			},
			include: {
				translations: true,
				parent: true,
				attributes: true
			}
		})
	}

	async update(
		storeId: string,
		categoryId: string,
		dto: UpdateCategoryDto,
		lang: string = 'en'
	) {
		await this.getById(categoryId, lang)

		if (dto.parentId === categoryId) {
			const message = this.messageService.conflict('category', lang)
			throw new ConflictException(message)
		}

		if (dto.parentId) {
			const parent = await this.prisma.category.findUnique({
				where: { id: dto.parentId }
			})

			if (!parent) {
				throw new NotFoundException(
					this.messageService.notFound('parent-category', lang)
				)
			}
		}

		await this.validateParent(categoryId, dto.parentId, storeId, lang)

		await this.prisma.category.update({
			where: { id: categoryId },
			data: {
				parentId: dto.parentId ?? undefined,
				order: dto.order
			}
		})

		if (dto.translations?.length) {
			await this.upsertCategoryTranslations(
				categoryId,
				storeId,
				dto.translations
			)
		}

		if (dto.attributeIds) {
			await this.prisma.categoryAttribute.deleteMany({
				where: { categoryId }
			})
			await this.prisma.categoryAttribute.createMany({
				data: dto.attributeIds.map(attributeId => ({
					categoryId,
					attributeId,
					isRequired: dto.isRequired ?? false
				}))
			})
		}

		return this.prisma.category.findUnique({
			where: { id: categoryId },
			include: {
				translations: true,
				parent: true,
				attributes: true,
				seo: true,
				children: true
			}
		})
	}

	async reorder(
		storeId: string,
		parentId: string | null,
		dto: ReorderCategoryDto,
		lang: string = 'en'
	) {
		const { ids } = dto
		return this.prisma.$transaction(async tx => {
			const count = await tx.category.count({
				where: {
					storeId,
					parentId,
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
					tx.category.update({
						where: { id },
						data: { order: index + 1 }
					})
				)
			)
		})
	}

	async delete(categoryId: string, lang: string) {
		await this.getById(categoryId, lang)

		await this.mediaService.deleteByObjectId(categoryId)

		return this.prisma.category.delete({
			where: { id: categoryId }
		})
	}

	private async findCategoriesWithMedia(
		categories: CategoryWithTranslations[]
	) {
		const categoryIds = categories.map(s => s.id)
		const media = await this.prisma.media.findMany({
			where: {
				objectId: { in: categoryIds },
				objectType: 'CATEGORY'
			}
		})

		const previewMap = new Map(media.map(m => [m.objectId, m]))

		return categories.map(category => ({
			...category,
			preview: previewMap.get(category.id) ?? null
		}))
	}

	private buildTree(
		categories: CategoryWithTranslations[],
		parentId: string | null = null
	): CategoryWithTranslations[] {
		return categories
			.filter(cat => cat.parentId === parentId)
			.map(cat => ({
				...cat,
				children: this.buildTree(categories, cat.id)
			}))
	}

	private async validateParent(
		categoryId: string,
		parentId: string | null | undefined,
		storeId: string,
		lang: string
	) {
		if (!parentId) return

		if (parentId === categoryId) {
			const message = this.messageService.conflict('category', lang)
			throw new ConflictException(message)
		}

		const parent = await this.prisma.category.findUnique({
			where: { id: parentId, storeId }
		})

		if (!parent) {
			throw new NotFoundException(
				this.messageService.notFound('parent-category', lang)
			)
		}
	}

	private async upsertCategoryTranslations(
		categoryId: string,
		storeId: string,
		translations: {
			language: EnumLanguage
			title: string
			description?: string
		}[]
	) {
		if (!translations || translations.length === 0) return []

		const translationsData = await Promise.all(
			translations.map(async t => {
				const [slug] = await generateUniqueSlug([t.title], this.prisma)
				return {
					storeId,
					language: t.language,
					title: t.title,
					description: t.description,
					slug,
					categoryId
				}
			})
		)

		await this.prisma.categoryTranslation.deleteMany({
			where: { categoryId }
		})

		return this.prisma.categoryTranslation.createMany({
			data: translationsData
		})
	}

	private sortCategoryAttribute(
		category: Category & {
			attributes: (CategoryAttribute & { attribute: Attribute })[]
		}
	) {
		if (category.attributes) {
			category.attributes.forEach(attr => {
				const values = attr.attribute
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
