import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { GeminiService } from 'src/libs/gemini/gemini.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'

import { SeoDto } from '../dto/seo.dto'
import { SeoSchemaType } from '../types/seo-schema.enum'
import { buildLocalSeo } from '../utils/build-local-seo.util'

@Injectable()
export class ProductSeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly geminiService: GeminiService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async getByProductId(
		storeId: string,
		productId: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStore(storeId, lang)

		return this.prisma.productSeo.findMany({
			where: { productId, language: mapLanguage(lang) }
		})
	}

	async getById(storeId: string, id: string, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

		const seo = await this.prisma.productSeo.findUnique({
			where: {
				id
			}
		})

		if (!seo) {
			throw new NotFoundException(
				this.messageService.notFound('seo', lang)
			)
		}

		return seo
	}

	async create(
		storeId: string,
		productId: string,
		userId: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		const store = await this.storeService.validateStoreByCreateEdit(
			storeId,
			userId,
			lang
		)

		const seoLang = dto.language?.toLowerCase() || lang.toLowerCase()

		const exists = await this.prisma.productSeo.findFirst({
			where: { productId, language: mapLanguage(seoLang) }
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('seo', lang)
			)
		}

		const domain = store.domain ?? 'http://localhost:3000'

		const product = await this.prisma.product.findUnique({
			where: { id: productId },
			include: {
				translations: true,
				category: { include: { translations: true } }
			}
		})

		if (!product)
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)

		const medias = await this.prisma.media.findMany({
			where: { objectId: productId, objectType: 'PRODUCT' }
		})

		const translation = product.translations.find(
			t => t.language === seoLang
		)

		const categoryTitle =
			product.category?.translations?.find(ct => ct.language === seoLang)
				?.title ?? ''

		const shouldGenerate =
			!dto.metaTitle ||
			!dto.metaDescription ||
			!dto.keywords ||
			!dto.ogTitle ||
			!dto.ogDescription

		const slugCashe = await this.prisma.slugCache.findFirst({
			where: {
				entityId: product.id,
				entityType: 'PRODUCT',
				language: mapLanguage(seoLang)
			},
			select: { slug: true }
		})
		const slug = slugCashe?.slug

		const aiSeo = shouldGenerate
			? await this.geminiService
					.generateSeo({
						title: translation?.title ?? undefined,
						description: translation?.description ?? undefined,
						category: categoryTitle,
						language: seoLang,
						url: `${domain}/products/${slug}`,
						type: SeoSchemaType.PRODUCT
					})
					.catch(err => {
						console.log('GEMINI ERROR', err)
						return null
					})
			: null

		const firstImageUrl =
			dto.ogImage ?? aiSeo?.ogImage ?? medias?.[0]?.url ?? undefined

		const canonical =
			dto.canonical ?? aiSeo?.canonical ?? `${domain}/products/${slug}`

		const localSeo = buildLocalSeo(
			{
				title: translation?.title,
				description: translation?.description,
				category: categoryTitle,
				language: mapLanguage(seoLang),
				canonical,
				type: SeoSchemaType.PRODUCT
			},
			this.messageService
		)

		const metaTitle =
			dto.metaTitle ?? aiSeo?.metaTitle ?? localSeo.metaTitle

		const metaDescription =
			dto.metaDescription ??
			aiSeo?.metaDescription ??
			localSeo.metaDescription

		const keywords =
			dto.keywords ?? aiSeo?.keywords ?? translation?.title ?? ''

		const ogTitle = dto.ogTitle ?? aiSeo?.ogTitle ?? metaTitle

		const ogDescription =
			dto.ogDescription ?? aiSeo?.ogDescription ?? metaDescription

		const robots = dto.robots ?? aiSeo?.robots ?? 'index,follow'

		const jsonLd = dto.jsonLd ?? aiSeo?.jsonLd ?? undefined

		return this.prisma.productSeo.create({
			data: {
				language: mapLanguage(seoLang),
				metaTitle,
				metaDescription,
				keywords,
				ogTitle,
				ogDescription,
				ogImage: firstImageUrl,
				canonical,
				robots,
				jsonLd: jsonLd
					? { ...jsonLd, image: firstImageUrl }
					: firstImageUrl
						? { image: firstImageUrl }
						: undefined,
				productId
			}
		})
	}

	async update(
		storeId: string,
		id: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		await this.getById(storeId, id, lang)

		return this.prisma.productSeo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(storeId: string, id: string, lang: string = 'en') {
		await this.getById(storeId, id, lang)
		return this.prisma.productSeo.delete({ where: { id } })
	}
}
