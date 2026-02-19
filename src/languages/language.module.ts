import { Global, Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import {
	AcceptLanguageResolver,
	HeaderResolver,
	I18nModule,
	QueryResolver
} from 'nestjs-i18n'
import { join } from 'path'

@Global()
@Module({
	imports: [
		ConfigModule,
		I18nModule.forRootAsync({
			imports: [ConfigModule],
			resolvers: [
				{ use: QueryResolver, options: ['lang'] },
				AcceptLanguageResolver,
				new HeaderResolver(['x-lang'])
			],
			useFactory: (configService: ConfigService) => ({
				fallbackLanguage:
					configService.get<string>('FALLBACK_LANGUAGE') || 'en',
				loaderOptions: {
					path: join(__dirname, '../../i18n/'),
					watch: true,
					filePattern: '*/*.json'
				}
			}),
			inject: [ConfigService]
		})
	],
	exports: [I18nModule]
})
export class LanguageModule {}
