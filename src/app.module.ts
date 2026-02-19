import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AuthModule } from './auth/auth.module'
import { CategoryModule } from './category/category.module'
import { ColorModule } from './color/color.module'
import { FileModule } from './file/file.module'
import { LanguageModule } from './languages/language.module'
import { MessagesModule } from './languages/messages/messages.module'
import { CloudinaryModule } from './library/cloudinary/cloudinary.module'
import { MediaModule } from './media/media.module'
import { OrderModule } from './order/order.module'
import { ProductModule } from './product/product.module'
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
		FileModule,
		StoreModule,
		OrderModule,
		StatisticsModule,
		ProductModule,
		CloudinaryModule,
		MediaModule
	]
})
export class AppModule {}
