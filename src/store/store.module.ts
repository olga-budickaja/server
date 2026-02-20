import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { StoreController } from './store.controller'
import { StoreService } from './store.service'

@Module({
	imports: [MessagesModule],
	controllers: [StoreController],
	providers: [StoreService, PrismaService]
})
export class StoreModule {}
