import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { ProductModule } from 'src/product/product.module'
import { SlugModule } from 'src/slug/slug.module'

import { CategoryController } from './category.controller'
import { CategoryService } from './category.service'

@Module({
	imports: [MediaModule, SlugModule, ProductModule],
	controllers: [CategoryController],
	providers: [CategoryService, PrismaService, MessagesService],
	exports: [CategoryService]
})
export class CategoryModule {}
