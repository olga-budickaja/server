import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { ProductGroupController } from './product-group.controller'
import { ProductGroupService } from './product-group.service'

@Module({
	imports: [MediaModule],
	controllers: [ProductGroupController],
	providers: [ProductGroupService, MessagesService, StoreService]
})
export class ProductGroupModule {}
