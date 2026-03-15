import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { I18nValidationPipe } from 'nestjs-i18n'

import { AppModule } from './app.module'
import { StoreSlugMiddleware } from './store/middlewares/store.middleware'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	const config = app.get(ConfigService)

	app.use(cookieParser(config.getOrThrow<string>('COOKIES_SECRET')))

	app.enableCors({
		origin: [process.env.CLIENT_URL ?? 'http://localhost:3000'],
		credentials: true,
		exposedHeaders: ['Set-Cookie']
	})

	app.use(StoreSlugMiddleware)

	// app.useGlobalPipes(new I18nValidationPipe())

	await app.listen(process.env.SERVER_PORT ?? 5000)
}
bootstrap()
