import { ConfigService } from '@nestjs/config'
import { I18nOptions } from 'nestjs-i18n'
import path from 'path'

export const getI18nConfig = async (
	configService: ConfigService
): Promise<I18nOptions> => ({
	fallbackLanguage: configService.getOrThrow('FALLBACK_LANGUAGE'),
	loaderOptions: {
		path: path.join(__dirname, '..', 'i18n/'),
		watch: true
	}
})
