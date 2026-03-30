import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { StoreService } from 'src/store/store.service'

import { SeoModule } from '../seo.module'
import { CategorySeoController } from './category-seo.controller'
import { CategorySeoService } from './category-seo.service'

@Module({
	imports: [SeoModule],
	controllers: [CategorySeoController],
	providers: [CategorySeoService, MessagesService, StoreService]
})
export class CategorySeoModule {}
