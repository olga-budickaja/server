import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AuthModule } from './auth/auth.module'
import { BreadcrumbModule } from './breadcrumb/breadcrumb.module'
import { CategoryModule } from './category/category.module'
import { ColorModule } from './color/color.module'
import { RedisModule } from './core/redis/redis.module'
import { CurrencyModule } from './currency/currency.module'
import { ExchangeRateModule } from './exchange-rate/exchange-rate.module'
import { LanguageModule } from './languages/language.module'
import { MessagesModule } from './languages/messages/messages.module'
import { CloudinaryModule } from './lib/cloudinary/cloudinary.module'
import { MediaModule } from './media/media.module'
import { OrderModule } from './order/order.module'
import { ProductModule } from './product/product.module'
import { ReviewModule } from './review/review.module'
import { CategorySeoModule } from './seo/category-seo/category-seo.module'
import { ProductSeoModule } from './seo/product-seo/product-seo.module'
import { StoreSeoModule } from './seo/store-seo/store-seo.module'
import { StatisticsModule } from './statistics/statistics.module'
import { StoreModule } from './store/store.module'
import { UserModule } from './user/user.module'

@Module({
	imports: [
		ConfigModule.forRoot(),
		LanguageModule,
		MessagesModule,
		AuthModule,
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
		RedisModule
	]
})
export class AppModule {}
