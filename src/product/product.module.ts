import { Module } from '@nestjs/common'
import { BreadcrumbModule } from 'src/breadcrumb/breadcrumb.module'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { PromotionModule } from 'src/promotion/promotion.module'
import { StoreService } from 'src/store/store.service'

import { ProductController } from './product.controller'
import { ProductService } from './product.service'

@Module({
	imports: [MediaModule, BreadcrumbModule, PromotionModule],
	controllers: [ProductController],
	providers: [ProductService, MessagesService, StoreService],
	exports: [ProductService]
})
export class ProductModule {}
