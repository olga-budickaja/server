import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { BreadcrumbService } from 'src/breadcrumb/breadcrumb.service'
import {
	Attribute,
	Category,
	CategoryAttribute
} from 'src/generated/prisma/client'
import type { EnumLanguage } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { MediaService } from 'src/media/media.service'
import { SlugService } from 'src/slug/slug.service'
import { StoreService } from 'src/store/store.service'
import { getBadgesByEntity } from 'src/utils/promotion-bage.util'

import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto'
import { ReorderCategoryDto } from './dto/reorder-category.dto'
import { categoryCatalogInclude } from './includes/category-catalog.include'
import { CategoryCatalogResponse } from './types/category-catalog-response.type'
import { CategoryCatalogPayload } from './types/include.type'

@Injectable()
export class CategoryService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService,
		private readonly storeService: StoreService,
		private readonly slugService: SlugService,
		private readonly breadcrimbService: BreadcrumbService
	) {}

	async getAllCategories(storeId: string, lang: string) {
		await this.storeService.validateStore(storeId, lang)

		const categories = await this.prisma.category.findMany({
			where: {
				storeId,
				translations: {
					some: { language: mapLanguage(lang) }
				}
			},
			include: categoryCatalogInclude
		})

		if (categories) {
			return this.findCategoriesWithMedia(categories, lang)
		}
	}

	async getById(
		storeId: string,
		categoryId: string,
		userId: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		const category = await this.prisma.category.findUnique({
			where: {
				id: categoryId,
				storeId
			},
			include: {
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

		const seo = await this.prisma.seo.findMany({
			where: { entityId: category.id, entityType: 'CATEGORY' }
		})

		const badges = getBadgesByEntity(
			this.prisma,
			category.id,
			'CATEGORY',
			category.createdAt,
			lang
		)

		return { ...category, medias, seo, badges }
	}

	async getByIdForFrontend(
		storeId: string,
		categoryId: string,
		lang: string
	) {
		const category = await this.prisma.category.findUnique({
			where: {
				storeId,
				id: categoryId
			},
			include: {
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

		const translation = category.translations.find(
			t => t.language === mapLanguage(lang)
		)

		const breadcrumbs = await this.breadcrimbService.getCategoryBreadcrumbs(
			category.id,
			storeId,
			lang
		)

		const seo = await this.prisma.seo.findMany({
			where: {
				entityId: category.id,
				entityType: 'CATEGORY',
				language: mapLanguage(lang)
			}
		})

		const badges = getBadgesByEntity(
			this.prisma,
			category.id,
			'CATEGORY',
			category.createdAt,
			lang
		)

		return {
			...category,
			breadcrumbs,
			translation,
			seo,
			badges
		}
	}

	async create(
		storeId: string,
		userId: string,
		dto: CreateCategoryDto,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)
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

		const category = await this.prisma.category.create({
			data: {
				storeId,
				order: dto.order ? dto.order : 1,

				translations: dto.translations
					? {
							create: dto.translations.map(t => ({
								storeId,
								language: t.language,
								title: t.title,
								description: t.description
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

		return category
	}

	async update(
		storeId: string,
		categoryId: string,
		userId: string,
		dto: UpdateCategoryDto,
		lang: string = 'en'
	) {
		await this.getById(storeId, categoryId, userId, lang)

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

	async delete(
		storeId: string,
		categoryId: string,
		userId: string,
		lang: string
	) {
		await this.getById(storeId, categoryId, userId, lang)

		await this.mediaService.deleteByObjectId(categoryId)

		await this.slugService.deleteSlugsForEntity(
			storeId,
			categoryId,
			'CATEGORY'
		)

		return this.prisma.category.delete({
			where: { id: categoryId }
		})
	}

	private async findCategoriesWithMedia(
		categories: CategoryCatalogPayload[],
		lang: string
	) {
		const categoryIds = categories.map(s => s.id)
		const media = await this.prisma.media.findMany({
			where: {
				objectId: { in: categoryIds },
				objectType: 'CATEGORY'
			}
		})

		const previewMap = new Map(media.map(m => [m.objectId, m]))

		const slugs = await this.prisma.slugCache.findMany({
			where: {
				entityId: { in: categoryIds },
				entityType: 'CATEGORY',
				language: mapLanguage(lang)
			},
			select: {
				entityId: true,
				slug: true
			}
		})

		const slugMap = new Map(slugs.map(s => [s.entityId, s]))

		const categoriesWithPromotions = categories.map(category => {
			const badges = getBadgesByEntity(
				this.prisma,
				category.id,
				'CATEGORY',
				category.createdAt,
				lang
			)

			return {
				...category,
				preview: previewMap.get(category.id) ?? null,
				slug: slugMap.get(category.id) ?? null,
				badges
			}
		})

		return categoriesWithPromotions
	}

	private buildTree(
		categories: CategoryCatalogResponse[],
		parentId: string | null = null
	): CategoryCatalogResponse[] {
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

		const translationsData = translations.map(t => ({
			storeId,
			language: t.language,
			title: t.title,
			description: t.description,
			categoryId
		}))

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
