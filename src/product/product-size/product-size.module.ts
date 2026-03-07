import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ProductSizeController } from './product-size.controller'
import { ProductSizeService } from './product-size.service'

@Module({
	controllers: [ProductSizeController],
	providers: [ProductSizeService, PrismaService, MessagesService]
})
export class ProductSizeModule {}
