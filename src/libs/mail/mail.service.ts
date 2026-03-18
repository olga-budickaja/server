import { MailerService } from '@nestjs-modules/mailer'
import { Injectable, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { render } from '@react-email/components'
import { I18nService } from 'nestjs-i18n'
import { mapLanguage } from 'src/languages/utils/map-language.util'

import { PrismaService } from '../prisma/prisma.service'
import { BoottstrapLoginTemplate } from './templates/bootstrap-login.template'
import ChangeTemplate from './templates/change.template'
import { PassportRecoveryTemplate } from './templates/pasport-recovery.template'
import { VerificationTemplate } from './templates/verification.template'
import { TextMessage } from './types/text-message.type'

@Injectable()
export class MailService {
	public constructor(
		private readonly mailerService: MailerService,
		private readonly configService: ConfigService,
		private readonly i18n: I18nService,
		private readonly prismaService: PrismaService
	) {}

	async sendCreateAdmin(email: string, token: string, lang: string) {
		const domain = this.configService.getOrThrow<string>('CLIENT_URL')

		const textMessage = this.getTextsMessage('bootstrap', lang, 'TeoShop')

		const dataMail = {
			domain,
			token,
			support: 'tokostyle19@gmail.com',
			colorButton: '#18b9ae',
			textMessage
		}

		const html = await render(BoottstrapLoginTemplate(dataMail))

		await this.sendMail(email, textMessage.preview, html)

		return true
	}

	async sendRecoveryPassword(
		storeId: string,
		email: string,
		token: string,
		lang: string
	) {
		const domain = this.configService.getOrThrow<string>('CLIENT_URL')

		const { support, colorButton } = await this.getStoreInfo(storeId, lang)

		const textMessage = this.getTextsMessage('recovery', lang)

		const dataMail = {
			domain,
			token,
			support,
			colorButton,
			textMessage
		}

		const html = await render(PassportRecoveryTemplate(dataMail))

		await this.sendMail(email, textMessage.preview, html)

		return true
	}

	async sendVerificationToken(
		email: string,
		token: string,
		storeId: string,
		lang: string
	) {
		const domain = this.configService.getOrThrow<string>('CLIENT_URL')

		const { storeName, support, colorButton } = await this.getStoreInfo(
			storeId,
			lang
		)

		const textMessage = this.getTextsMessage(
			'verification',
			lang,
			storeName
		)

		const dataMail = {
			storeId,
			domain,
			token,
			support,
			colorButton,
			textMessage
		}

		const html = await render(VerificationTemplate(dataMail))

		await this.sendMail(email, textMessage.preview, html)

		return true
	}

	async sendChangePin(
		source: string,
		email: string,
		pin: string,
		storeId: string,
		lang: string
	) {
		const { storeName, support, colorButton } = await this.getStoreInfo(
			storeId,
			lang
		)

		const textMessage = this.getTextsMessage(
			`change.${source}`,
			lang,
			storeName
		)

		const dataMail = {
			pin,
			support,
			colorButton,
			textMessage
		}

		const html = await render(ChangeTemplate(dataMail))

		await this.sendMail(email, textMessage.preview, html)

		return true
	}

	private getTextsMessage(
		source: string,
		lang: string,
		storeName?: string
	): TextMessage {
		return {
			preview: this.i18n.translate(`email.${source}.preview`, {
				lang
			}),
			title: this.i18n.translate(`email.${source}.title`, {
				lang
			}),
			greeting: this.i18n.translate(`email.${source}.greeting`, {
				lang,
				args: { storeName }
			}),
			link: this.i18n.translate(`email.${source}.link`, { lang }),
			help: this.i18n.translate(`email.footer.help`, { lang }),
			pin: {
				title: this.i18n.translate('email.pin.title', { lang }),
				info: this.i18n.translate('email.pin.info', { lang })
			}
		}
	}

	private async getStoreInfo(
		storeId: string,
		lang: string
	): Promise<{ storeName: string; support: string; colorButton: string }> {
		const store = await this.prismaService.store.findUnique({
			where: { id: storeId },
			include: {
				translations: {
					where: { language: mapLanguage(lang) },
					take: 1
				},
				colors: {
					take: 1
				}
			}
		})

		const storeName = store?.name ?? 'Example Name'
		const support = store?.supportEmail ?? 'example@gmail.com'

		if (!store?.colors?.[0].value) {
			throw new NotFoundException(
				'Base color for store not founded. Create base color'
			)
		}
		const colorButton = store?.colors?.[0].value
			? store?.colors?.[0].value
			: '#18b9ae'

		return { storeName, support, colorButton }
	}

	private sendMail(email: string, subject: string, html: string) {
		return this.mailerService.sendMail({
			to: email,
			subject,
			html
		})
	}
}
