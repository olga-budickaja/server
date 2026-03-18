import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { CategorySeoController } from './category-seo.controller'
import { CategorySeoService } from './category-seo.service'

@Module({
	imports: [MediaModule],
	controllers: [CategorySeoController],
	providers: [CategorySeoService, MessagesService, StoreService]
})
export class CategorySeoModule {}
