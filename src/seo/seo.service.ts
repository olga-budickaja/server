import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { GeminiService } from 'src/libs/gemini/gemini.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'

import { SeoDto } from './dto/seo.dto'
import { SEO_SCHEMA_MAP } from './maps/seo-schema.map'
import { SeoSchemaType } from './types/seo-schema.enum'
import { getSeoItems } from './utils/get-seo-items.util'

@Injectable()
export class SeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly geminiService: GeminiService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async get(
		storeId: string,
		entityId: string,
		entityType: SlugEntityType,
		lang: string = 'en'
	) {
		await this.storeService.validateStore(storeId, lang)

		return this.prisma.seo.findFirst({
			where: {
				entityId,
				entityType,
				language: mapLanguage(lang)
			}
		})
	}

	async getById(
		storeId: string,
		userId: string,
		id: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		const seo = await this.prisma.seo.findUnique({ where: { id } })

		if (!seo) {
			throw new NotFoundException(
				this.messageService.notFound('seo', lang)
			)
		}

		return seo
	}

	async create(
		storeId: string,
		entityId: string,
		entityType: SlugEntityType,
		dto: SeoDto,
		userId: string,
		lang: string = 'en'
	) {
		const store = await this.storeService.validateStoreByCreateEdit(
			storeId,
			userId,
			lang
		)

		const seoLang = dto.language
		const seoType = this.getSeoSchemaType(entityType)

		const exists = await this.prisma.seo.findFirst({
			where: {
				entityId: entityId,
				entityType: entityType,
				language: seoLang
			}
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('seo', lang)
			)
		}

		const domain = store.domain ?? 'http://localhost:3000'

		const slugCache = await this.prisma.slugCache.findFirst({
			where: {
				entityId,
				entityType,
				language: seoLang
			},
			select: { slug: true }
		})

		const slug = slugCache?.slug

		const medias = await this.prisma.media.findMany({
			where: { objectId: entityId }
		})

		let categoryTitle = ''

		if (entityType === SlugEntityType.PRODUCT) {
			const product = await this.prisma.product.findUnique({
				where: { id: entityId },
				include: {
					translations: true,
					category: { include: { translations: true } }
				}
			})

			if (!product)
				throw new NotFoundException(
					this.messageService.notFound('product', lang)
				)

			categoryTitle =
				product.category?.translations?.find(
					ct => ct.language === seoLang
				)?.title ?? ''
		}

		const shouldGenerate =
			!dto.metaTitle ||
			!dto.metaDescription ||
			!dto.keywords ||
			!dto.ogTitle ||
			!dto.ogDescription

		const translation = dto.translations
			? dto.translations?.find(t => t.language === seoLang)
			: await this.getTranslation(entityId, entityType)

		if (!translation) {
			throw new NotFoundException(
				this.messageService.notFound('translation', lang)
			)
		}

		const translationTitle =
			'title' in translation
				? translation.title
				: 'name' in translation
					? translation.name
					: undefined
		const translationDescription =
			'description' in translation
				? (translation.description ?? undefined)
				: undefined

		const aiSeo = shouldGenerate
			? await this.geminiService
					.generateSeo({
						title: translationTitle,
						description: translationDescription,
						category: categoryTitle,
						language: seoLang,
						url: slug ? `${domain}/${slug}` : domain,
						type: seoType
					})
					.catch(() => null)
			: null

		const canonical =
			dto.canonical ??
			aiSeo?.canonical ??
			domain + (slug ? `/${slug}` : '')

		const normalizedTranslation = {
			...translation,
			description:
				'description' in translation
					? (translation.description ?? undefined)
					: undefined
		}

		const {
			metaTitle,
			metaDescription,
			keywords,
			ogTitle,
			ogImage,
			ogDescription,
			robots,
			jsonLd
		} = getSeoItems(
			dto,
			seoType,
			aiSeo,
			normalizedTranslation,
			medias,
			canonical,
			seoLang,
			this.messageService
		)

		return this.prisma.seo.create({
			data: {
				entityId,
				entityType,
				language: seoLang,
				metaTitle,
				metaDescription,
				keywords,
				ogTitle,
				ogDescription,
				ogImage,
				canonical,
				robots,
				jsonLd,
				sitemapPriority: dto.sitemapPriority,
				sitemapChangefreq: dto.sitemapChangefreq,
				noindex: dto.noindex
			}
		})
	}

	async update(
		storeId: string,
		userId: string,
		id: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		return this.prisma.seo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(
		storeId: string,
		userId: string,
		id: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		return this.prisma.seo.delete({ where: { id } })
	}

	private getSeoSchemaType(entityType: SlugEntityType): SeoSchemaType {
		return SEO_SCHEMA_MAP[entityType] ?? SeoSchemaType.WEB_PAGE
	}

	private async getTranslation(entityId: string, entityType: SlugEntityType) {
		switch (entityType) {
			case 'STORE':
				return this.prisma.storeTranslation.findFirst({
					where: {
						storeId: entityId
					}
				})
			case 'PRODUCT':
				return this.prisma.productTranslation.findFirst({
					where: {
						productId: entityId
					}
				})
			case 'CATEGORY':
				return this.prisma.categoryTranslation.findFirst({
					where: {
						categoryId: entityId
					}
				})
			case 'ATTRIBUTE':
				return this.prisma.attributeTranslation.findFirst({
					where: {
						attributeId: entityId
					}
				})
			case 'PAGE':
				return this.prisma.pageTranslation.findFirst({
					where: {
						pageId: entityId
					}
				})
			case 'PROMOTION':
				return this.prisma.promotionTranslation.findFirst({
					where: {
						promotionId: entityId
					}
				})
			case 'BRAND':
				return this.prisma.brandTranslation.findFirst({
					where: {
						brandId: entityId
					}
				})
			case 'BLOG_POST':
				return this.prisma.blogTranslation.findFirst({
					where: {
						blogId: entityId
					}
				})
			case 'SEARCH':
				return this.prisma.productTranslation.findFirst({
					where: {
						productId: entityId
					}
				})
			default:
				throw new Error(
					`Unsupported entity type: ${entityType as string}`
				)
		}
	}
}
