import { Injectable } from '@nestjs/common'
import { I18nService } from 'nestjs-i18n'

@Injectable()
export class MessagesService {
	constructor(private readonly i18n: I18nService) {}

	notFound(resource: string, lang: string) {
		return this.i18n.translate(`messages.not_found.${resource}`, { lang })
	}

	alreadyExists(resource: string, lang: string) {
		return this.i18n.translate(`messages.already_exists.${resource}`, {
			lang
		})
	}

	invalidToken(resource: string, lang: string) {
		return this.i18n.translate(`messages.invalid_token.${resource}`, {
			lang
		})
	}
}
