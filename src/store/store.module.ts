import { Global, Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesModule } from 'src/languages/messages/messages.module'
import { MediaModule } from 'src/media/media.module'

import { StoreController } from './store.controller'
import { StoreService } from './store.service'

@Global()
@Module({
	imports: [MessagesModule, MediaModule],
	controllers: [StoreController],
	providers: [StoreService, PrismaService]
})
export class StoreModule {}
