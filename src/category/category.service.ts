import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { ProductService } from 'src/product/product.service'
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
				attributes: true,
				seo: true,
				parent: true
			}
		})

		return this.findCategoriesWithMedia(categories)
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
				translations: cat.translations.filter(
					t => t.language === mapLanguage(lang)
				)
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

		const breadcrumbs: BreadcrumbItem[] = []
		let parentId: string | null = current.parentId

		while (parentId) {
			const parent = map.get(parentId)
			if (!parent) break

			const translation = parent.translations.find(
				t => t.language === mapLanguage(lang)
			)

			breadcrumbs.unshift({
				id: parent.id,
				title: translation?.title ?? '',
				slug: translation?.slug ?? ''
			})

			parentId = parent.parentId
		}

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

	async getById(categoryId: string, lang: string = 'en') {
		const category = await this.prisma.category.findUnique({
			where: {
				id: categoryId
			},
			include: {
				seo: true,
				translations: true,
				attributes: true
			}
		})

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

		const translationsData = dto.translations
			? await Promise.all(
					dto.translations.map(async t => {
						const [slug] = await generateUniqueSlug(
							[t.title],
							this.prisma
						)
						return {
							storeId: t.storeId,
							language: t.language,
							title: t.title,
							description: t.description,
							slug
						}
					})
				)
			: []

		const updatedCategory = await this.prisma.category.update({
			where: { id: categoryId },
			data: {
				parentId: dto.parentId ?? undefined,
				order: dto.order,
				translations: dto.translations
					? {
							deleteMany: {},
							create: translationsData
						}
					: undefined,
				attributes: dto.attributeIds
					? {
							deleteMany: {},
							createMany: {
								data: dto.attributeIds.map(attributeId => ({
									attributeId,
									isRequired: dto.isRequired ?? false
								}))
							}
						}
					: undefined
			},
			include: {
				translations: true,
				parent: true,
				attributes: true,
				children: true,
				seo: true
			}
		})

		return updatedCategory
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

			for (let i = 0; i < ids.length; i++) {
				await tx.category.update({
					where: { id: ids[i] },
					data: { order: i + 1 }
				})
			}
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

		const previewMap = new Map<string, (typeof media)[number]>()

		for (const m of media) {
			if (!previewMap.has(m.objectId)) {
				previewMap.set(m.objectId, m)
			}
		}

		const categoriesWithPreview = categories.map(category => ({
			...category,
			preview: previewMap.get(category.id) ?? null
		}))

		return categoriesWithPreview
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
}
