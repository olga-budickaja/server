import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { CategorySeoController } from './category-seo.controller'
import { CategorySeoService } from './category-seo.service'

@Module({
	controllers: [CategorySeoController],
	providers: [CategorySeoService, PrismaService, MessagesService]
})
export class CategorySeoModule {}
