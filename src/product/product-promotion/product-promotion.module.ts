import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ProductModule } from '../product.module'
import { ProductPromotionController } from './product-promotion.controller'
import { ProductPromotionService } from './product-promotion.service'

@Module({
	imports: [ProductModule],
	controllers: [ProductPromotionController],
	providers: [ProductPromotionService, PrismaService, MessagesService]
})
export class ProductPromotionModule {}
