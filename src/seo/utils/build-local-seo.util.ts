import { EnumLanguage } from 'src/generated/prisma/enums'
import type { MessagesService } from 'src/languages/messages/messages.service'
import { toI18n } from 'src/languages/utils/map-language.util'

import { SeoSchemaType } from '../types/seo-schema.enum'

export function buildLocalSeo(
	params: {
		title?: string | null
		description?: string | null
		category?: string | null
		language: EnumLanguage
		canonical: string
		type: SeoSchemaType
	},
	messageService: MessagesService
) {
	const { title, description, category, language, canonical, type } = params

	const t = title ?? type
	const c = category ?? ''

	const texts = messageService.generateSeo(type, toI18n(language))

	let metaTitle = t
	if (texts.buy) metaTitle = `${texts.buy} ${t}`
	if (c && texts.online) metaTitle += ` ${texts.online} | ${c}`
	else if (c) metaTitle += ` | ${c}`

	const metaDescription = description ?? texts.desc ?? t

	const keywordsArray = [
		...t.split(' '),
		...c.split(' '),
		texts.buy ? `${t} ${texts.buy}` : '',
		texts.online ? `${t} ${texts.online}` : '',
		texts.browse ? `${t} ${texts.browse}` : ''
	].filter(Boolean)

	const keywords = keywordsArray.join(', ')

	const jsonLd: Record<string, unknown> = {
		'@context': 'https://schema.org',
		name: t,
		description: metaDescription,
		url: canonical
	}

	switch (type) {
		case SeoSchemaType.PRODUCT:
			jsonLd['@type'] = 'Product'
			break
		case SeoSchemaType.COLLECTION_PAGE:
			jsonLd['@type'] = 'CollectionPage'
			jsonLd['mainEntity'] = { '@type': 'ItemList' }
			break
		case SeoSchemaType.ITEM_LIST:
			jsonLd['@type'] = 'ItemList'
			break
		case SeoSchemaType.STORE:
			jsonLd['@type'] = 'Store'
			break
		case SeoSchemaType.BRAND:
			jsonLd['@type'] = 'Brand'
			break
		case SeoSchemaType.ARTICLE:
			jsonLd['@type'] = 'Article'
			break
		case SeoSchemaType.BLOG_POSTING:
			jsonLd['@type'] = 'BlogPosting'
			break
		case SeoSchemaType.FAQ_PAGE:
			jsonLd['@type'] = 'FAQPage'
			break
		case SeoSchemaType.CONTACT_PAGE:
			jsonLd['@type'] = 'ContactPage'
			break
		case SeoSchemaType.ABOUT_PAGE:
			jsonLd['@type'] = 'AboutPage'
			break
		case SeoSchemaType.SEARCH_RESULTS:
			jsonLd['@type'] = 'SearchResultsPage'
			break
		case SeoSchemaType.WEB_PAGE:
		default:
			jsonLd['@type'] = 'WebPage'
			break
	}

	return {
		metaTitle,
		metaDescription,
		keywords,
		ogTitle: metaTitle,
		ogDescription: metaDescription,
		canonical,
		robots: 'index,follow',
		jsonLd
	}
}
