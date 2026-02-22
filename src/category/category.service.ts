import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { createSlug } from 'src/utils/slugify'

import { CreateCategoryDto } from './dto/create-category.dto'
import { ReorderCategoryDto } from './dto/reorder-category.dto'
import { UpdateCategoryDto } from './dto/update-category.dto'
import { CategoryWithTranslations } from './types/CategoryWithTranslationsType'

@Injectable()
export class CategoryService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService
	) {}

	async getAllByStoreId(storeId: string) {
		const categories = await this.prisma.category.findMany({
			where: { storeId },
			include: {
				translations: true,
				seo: true
			}
		})

		await this.findCategoriesWidthMedia(categories)
	}

	async getAllByStoreIdForLanguage(storeId: string, lang: string) {
		const categories = await this.prisma.category.findMany({
			where: {
				storeId,
				translations: { some: { language: mapLanguage(lang) } }
			},
			include: {
				translations: true,
				seo: true
			}
		})

		await this.findCategoriesWidthMedia(categories)
	}

	async getById(categoryId: string, lang: string = 'en') {
		const category = await this.prisma.category.findUnique({
			where: {
				id: categoryId
			},
			include: {
				seo: true,
				translations: true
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

	async create(storeId: string, dto: CreateCategoryDto, lang: string = 'en') {
		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		const slugs = await this.generateUniqueSlug(
			dto.translations.map(t => t.title)
		)

		return this.prisma.category.create({
			data: {
				storeId,
				order: dto.order ? dto.order : 1,
				translations: dto.translations
					? {
							create: dto.translations.map((t, i) => ({
								language: t.language,
								title: t.title,
								description: t.description,
								slug: slugs[i]
							}))
						}
					: undefined
			},
			include: {
				translations: true
			}
		})
	}

	async update(
		categoryId: string,
		dto: UpdateCategoryDto,
		lang: string = 'en'
	) {
		await this.getById(categoryId, lang)

		const translationsData = dto.translations
			? await Promise.all(
					dto.translations.map(async t => {
						const [slug] = await this.generateUniqueSlug([t.title])
						return {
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
				order: dto.order,
				translations: dto.translations
					? {
							deleteMany: {},
							create: translationsData
						}
					: undefined
			},
			include: {
				translations: true,
				seo: true
			}
		})

		return updatedCategory
	}

	async reorder(
		storeId: string,
		dto: ReorderCategoryDto,
		lang: string = 'en'
	) {
		const { ids } = dto
		return this.prisma.$transaction(async tx => {
			const count = await tx.category.count({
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

	private async generateUniqueSlug(titles: string[]): Promise<string[]> {
		const slugs: string[] = []

		for (const title of titles) {
			const baseSlug = createSlug(title)
			let slug = baseSlug
			let count = 1

			while (true) {
				const [cat, prod, store] = await Promise.all([
					this.prisma.category.findFirst({
						where: { translations: { some: { slug } } }
					}),
					this.prisma.product.findFirst({
						where: { translations: { some: { slug } } }
					}),
					this.prisma.store.findFirst({
						where: { translations: { some: { slug } } }
					})
				])

				if (!cat && !prod && !store) break

				slug = `${baseSlug}-${count}`
				count++
			}

			slugs.push(slug)
		}

		return slugs
	}

	private async findCategoriesWidthMedia(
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
}
