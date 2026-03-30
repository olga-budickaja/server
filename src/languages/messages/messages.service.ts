import { Injectable } from '@nestjs/common'
import { I18nService } from 'nestjs-i18n'
import { SeoSchemaType } from 'src/seo/types/seo-schema.enum'
import { SeoText } from 'src/seo/types/seo.type'

import { GrammaticalCase } from '../types/grammatica.type'
import { ResourceType } from '../types/language.type'

@Injectable()
export class MessagesService {
	constructor(private readonly i18n: I18nService) {}

	notFound(resource: string, lang: string) {
		return this.i18n.translate(`messages.not_found.${resource}`, { lang })
	}

	notVerified(lang: string) {
		return this.i18n.translate(`messages.not_verify`, { lang })
	}

	verified(lang: string) {
		return this.i18n.translate(`messages.verify`, { lang })
	}

	validationError(field: string, lang: string, args?: Record<string, any>) {
		return this.i18n.translate(`validation.${field}`, {
			lang,
			args
		})
	}

	alreadyExists(resource: string, lang: string) {
		return this.i18n.t(`messages.already_exists.${resource}`, {
			lang
		})
	}

	required(resource: string, lang: string) {
		return this.i18n.translate(`messages.required.${resource}`, { lang })
	}

	invalidToken(resource: string, lang: string) {
		return this.i18n.translate(`messages.invalid_token.${resource}`, {
			lang
		})
	}

	uploadError(resource: string, lang: string) {
		return this.i18n.translate(`upload.errors.${resource}`, { lang })
	}

	generateSeo(type: SeoSchemaType, lang: string): SeoText {
		const mapping: Record<SeoSchemaType, string> = {
			[SeoSchemaType.PRODUCT]: 'product',
			[SeoSchemaType.COLLECTION_PAGE]: 'collection',
			[SeoSchemaType.WEB_PAGE]: 'web',
			[SeoSchemaType.ITEM_LIST]: 'itemList',
			[SeoSchemaType.STORE]: 'store',
			[SeoSchemaType.BRAND]: 'brand',
			[SeoSchemaType.ARTICLE]: 'article',
			[SeoSchemaType.BLOG_POSTING]: 'blogPosting',
			[SeoSchemaType.FAQ_PAGE]: 'FAQPage',
			[SeoSchemaType.CONTACT_PAGE]: 'ContactPage',
			[SeoSchemaType.ABOUT_PAGE]: 'AboutPage',
			[SeoSchemaType.SEARCH_RESULTS]: 'SearchResultsPage'
		}

		const key = mapping[type] ?? 'web'

		const texts: SeoText = {
			desc: this.i18n.translate(`seo.${key}.desc`, { lang }) || ''
		}

		const optionalFields: (keyof SeoText)[] = [
			'buy',
			'browse',
			'online',
			'welcome'
		]

		optionalFields.forEach(field => {
			const value = this.i18n.translate(`seo.${key}.${field}`, { lang })
			if (value) {
				texts[field] = value
			}
		})

		return texts
	}

	conflict(resource: string, lang: string) {
		return this.i18n.translate(`messages.conflict.${resource}`, { lang })
	}

	action(
		action: 'delete' | 'create' | 'update',
		resource: ResourceType,
		lang: string,
		gramCase: GrammaticalCase = 'nominative'
	) {
		const item = this.getResourceName(resource, lang, gramCase)

		return this.i18n.translate(`actions.actions.${action}`, {
			lang,
			args: { item }
		})
	}

	private getResourceName(
		resource: ResourceType,
		lang: string,
		gramCase: GrammaticalCase = 'nominative'
	): string {
		const translation = this.i18n.translate(
			`actions.resources.${resource}`,
			{ lang }
		)

		if (typeof translation === 'object' && translation !== null) {
			return translation[gramCase] ?? translation['nominative']
		}

		return translation
	}
}
