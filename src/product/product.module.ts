import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { BreadcrumbModule } from 'src/breadcrumb/breadcrumb.module'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'

import { ProductController } from './product.controller'
import { ProductService } from './product.service'

@Module({
	imports: [MediaModule, BreadcrumbModule],
	controllers: [ProductController],
	providers: [ProductService, PrismaService, MessagesService],
	exports: [ProductService]
})
export class ProductModule {}
