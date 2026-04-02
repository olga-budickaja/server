import { Global, Module } from '@nestjs/common'
import { MessagesModule } from 'src/languages/messages/messages.module'
import { MediaModule } from 'src/media/media.module'

import { CreateStoreController } from './create-store.controller'
import { StoreController } from './store.controller'
import { StoreService } from './store.service'

@Global()
@Module({
	imports: [MessagesModule, MediaModule],
	controllers: [StoreController, CreateStoreController],
	providers: [StoreService],
	exports: [StoreService]
})
export class StoreModule {}
