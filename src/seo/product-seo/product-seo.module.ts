import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { ProductSeoController } from './product-seo.controller'
import { ProductSeoService } from './product-seo.service'

@Module({
	imports: [MediaModule],
	controllers: [ProductSeoController],
	providers: [ProductSeoService, MessagesService, StoreService]
})
export class ProductSeoModule {}
