import { Injectable } from '@nestjs/common'
import { I18nService } from 'nestjs-i18n'

@Injectable()
export class MessagesService {
	constructor(private readonly i18n: I18nService) {}

	notFound(resource: string, lang: string) {
		return this.i18n.translate(`messages.not_found.${resource}`, { lang })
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
}
