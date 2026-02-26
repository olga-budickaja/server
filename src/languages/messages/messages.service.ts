import { Injectable } from '@nestjs/common'
import { I18nService } from 'nestjs-i18n'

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
