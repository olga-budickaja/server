import { Module } from '@nestjs/common'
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
import { MailModule } from './libs/mail/mail.module'
import { RedisModule } from './libs/redis/redis.module'
import { MediaModule } from './media/media.module'
import { OrderModule } from './order/order.module'
import { ProductGroupModule } from './product/product-group/product-group.module'
import { ProductPromotionModule } from './product/product-promotion/product-promotion.module'
import { ProductModule } from './product/product.module'
import { ReviewModule } from './review/review.module'
import { CategorySeoModule } from './seo/category-seo/category-seo.module'
import { ProductSeoModule } from './seo/product-seo/product-seo.module'
import { StoreSeoModule } from './seo/store-seo/store-seo.module'
import { StatisticsModule } from './statistics/statistics.module'
import { StoreModule } from './store/store.module'
import { UserModule } from './user/user.module'
import { PromotionEngineModule } from './product/product-promotion/promotion-engine/promotion-engine.module';
import { CartModule } from './order/cart/cart.module';
import { SlugModule } from './slug/slug.module';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		LanguageModule,
		MessagesModule,
		AuthModule,
		VerificationModule,
		UserModule,
		ColorModule,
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
		ProductGroupModule,
		AttributeModule,
		PromotionEngineModule,
		CartModule,
		SlugModule
	]
})
export class AppModule {}
