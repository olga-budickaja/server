import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'

import { CategoryController } from './category.controller'
import { CategoryService } from './category.service'

@Module({
	imports: [MediaModule],
	controllers: [CategoryController],
	providers: [CategoryService, PrismaService, MessagesService]
})
export class CategoryModule {}
