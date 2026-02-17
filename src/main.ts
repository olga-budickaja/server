import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { I18nValidationPipe } from 'nestjs-i18n'

import { AppModule } from './app.module'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	app.use(cookieParser())
	app.enableCors({
		origin: [process.env.CLIENT_URL ?? 'http://localhost:5000'],
		credentials: true,
		exposedHeaders: ['Set-Cookie']
	})
	app.useGlobalPipes(new I18nValidationPipe())

	await app.listen(process.env.SERVER_PORT ?? 5000)
}
bootstrap()
