import type {
	AttributeTranslation,
	CategoryTranslation,
	ProductTranslation,
	StoreTranslation
} from 'src/generated/prisma/client'
import { EnumLanguage } from 'src/generated/prisma/enums'
import type { MessagesService } from 'src/languages/messages/messages.service'

import { SeoDto, TranslationDto } from '../dto/seo.dto'
import { SeoSchemaType } from '../types/seo-schema.enum'
import { buildLocalSeo } from './build-local-seo.util'

export function getSeoItems(
	dto: SeoDto,
	type: SeoSchemaType,
	aiSeo: SeoDto | null,
	translation: TranslationDto,
	medias: { url: string }[] | null,
	canonical: string,
	seoLang: EnumLanguage,
	messageService: MessagesService
) {
	const firstImageUrl =
		dto.ogImage ?? aiSeo?.ogImage ?? medias?.[0]?.url ?? undefined

	const translationTitle =
		'title' in translation ? translation.title : translation.name

	const translationDescription =
		'description' in translation ? (translation.description ?? '') : ''

	const localSeo = buildLocalSeo(
		{
			title: translationTitle,
			description: translationDescription,
			language: seoLang,
			canonical,
			type
		},
		messageService
	)

	const metaTitle = dto.metaTitle ?? aiSeo?.metaTitle ?? localSeo.metaTitle

	const metaDescription =
		dto.metaDescription ??
		aiSeo?.metaDescription ??
		localSeo.metaDescription

	const keywords = dto.keywords ?? aiSeo?.keywords ?? translationTitle ?? ''

	const ogTitle = dto.ogTitle ?? aiSeo?.ogTitle ?? metaTitle

	const ogDescription =
		dto.ogDescription ?? aiSeo?.ogDescription ?? metaDescription

	const robots = dto.robots ?? aiSeo?.robots ?? 'index,follow'

	const jsonLd = dto.jsonLd ?? aiSeo?.jsonLd ?? undefined

	return {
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
				: undefined
	}
}
