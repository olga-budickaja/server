import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ProductModule } from '../product.module'
import { ProductPromotionController } from './product-promotion.controller'
import { ProductPromotionService } from './product-promotion.service'

@Module({
	imports: [ProductModule],
	controllers: [ProductPromotionController],
	providers: [ProductPromotionService, MessagesService]
})
export class ProductPromotionModule {}
