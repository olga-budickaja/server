import {
	MiddlewareConsumer,
	Module,
	NestModule,
	RequestMethod
} from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AttributeModule } from './attribute/attribute.module'
import { AuthModule } from './auth/auth.module'
import { RecoveryModule } from './auth/recovery/recovery.module'
import { VerificationModule } from './auth/verification/verification.module'
import { BreadcrumbModule } from './breadcrumb/breadcrumb.module'
import { CategoryModule } from './category/category.module'
import { ColorModule } from './color/color.module'
import { CurrencyModule } from './currency/currency.module'
import { ExchangeRateModule } from './exchange-rate/exchange-rate.module'
import { LanguageModule } from './languages/language.module'
import { MessagesModule } from './languages/messages/messages.module'
import { CloudinaryModule } from './libs/cloudinary/cloudinary.module'
import { CronModule } from './libs/cron/cron.module'
import { GeminiModule } from './libs/gemini/gemini.module'
import { MailModule } from './libs/mail/mail.module'
import { PrismaMiddleware } from './libs/prisma/middlewares/prisma.middleware'
import { PrismaModule } from './libs/prisma/prisma.module'
import { RedisModule } from './libs/redis/redis.module'
import { MediaModule } from './media/media.module'
import { CartModule } from './order/cart/cart.module'
import { OrderModule } from './order/order.module'
import { ProductGroupModule } from './product/product-group/product-group.module'
import { ProductImportModule } from './product/product-import/product-import.module'
import { ProductPromotionModule } from './product/product-promotion/product-promotion.module'
import { PromotionEngineModule } from './product/product-promotion/promotion-engine/promotion-engine.module'
import { ProductModule } from './product/product.module'
import { ReviewModule } from './review/review.module'
import { CategorySeoModule } from './seo/category-seo/category-seo.module'
import { ProductSeoModule } from './seo/product-seo/product-seo.module'
import { SeoModule } from './seo/seo.module'
import { StoreSeoModule } from './seo/store-seo/store-seo.module'
import { SlugResolverMiddleware } from './slug/middlewares/slug-resolver.middleware'
import { SlugModule } from './slug/slug.module'
import { StatisticsModule } from './statistics/statistics.module'
import { StoreSlugMiddleware } from './store/middlewares/store.middleware'
import { StoreModule } from './store/store.module'
import { UserModule } from './user/user.module'

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		PrismaModule,
		LanguageModule,
		MessagesModule,
		AuthModule,
		VerificationModule,
		UserModule,
		ColorModule,
		GeminiModule,
		CategoryModule,
		StoreModule,
		OrderModule,
		StatisticsModule,
		ProductModule,
		CloudinaryModule,
		MediaModule,
		StoreSeoModule,
		ProductSeoModule,
		CategorySeoModule,
		CurrencyModule,
		ExchangeRateModule,
		ReviewModule,
		BreadcrumbModule,
		RedisModule,
		MailModule,
		RecoveryModule,
		CronModule,
		ProductPromotionModule,
		ProductImportModule,
		ProductGroupModule,
		AttributeModule,
		PromotionEngineModule,
		CartModule,
		SlugModule,
		SeoModule
	]
})
export class AppModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer
			.apply(
				PrismaMiddleware,
				StoreSlugMiddleware,
				SlugResolverMiddleware
			)
			.forRoutes({
				path: ':storeSlug/*',
				method: RequestMethod.ALL
			})
	}
}
