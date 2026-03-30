import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { GeminiModule } from 'src/libs/gemini/gemini.module'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { ProductSeoController } from './product-seo.controller'
import { ProductSeoService } from './product-seo.service'

@Module({
	imports: [MediaModule, GeminiModule],
	controllers: [ProductSeoController],
	providers: [ProductSeoService, MessagesService, StoreService],
	exports: [ProductSeoService]
})
export class ProductSeoModule {}
