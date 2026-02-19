import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { StoreController } from './store.controller'
import { StoreService } from './store.service'

@Module({
	controllers: [StoreController],
	providers: [StoreService, PrismaService, MessagesService]
})
export class StoreModule {}
