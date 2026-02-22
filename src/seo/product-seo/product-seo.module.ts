import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ProductSeoController } from './product-seo.controller'
import { ProductSeoService } from './product-seo.service'

@Module({
	controllers: [ProductSeoController],
	providers: [ProductSeoService, PrismaService, MessagesService]
})
export class ProductSeoModule {}
