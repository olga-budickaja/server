import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ProductGroupController } from './product-group.controller'
import { ProductGroupService } from './product-group.service'

@Module({
	controllers: [ProductGroupController],
	providers: [ProductGroupService, PrismaService, MessagesService]
})
export class ProductGroupModule {}
