import { BadRequestException, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { I18nValidationPipe } from 'nestjs-i18n'

import { AppModule } from './app.module'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	const config = app.get(ConfigService)

	app.use(cookieParser(config.getOrThrow<string>('COOKIES_SECRET')))

	app.enableCors({
		origin: [process.env.CLIENT_URL ?? 'http://localhost:3000'],
		credentials: true,
		exposedHeaders: ['Set-Cookie']
	})

	app.useGlobalPipes(
		new I18nValidationPipe(),
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				console.log('VALIDATION ERRORS:', errors)
				return new BadRequestException(errors)
			}
		})
	)

	await app.listen(process.env.SERVER_PORT ?? 5000)
}
bootstrap()
