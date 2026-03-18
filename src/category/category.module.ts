import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { SlugModule } from 'src/slug/slug.module'
import { StoreService } from 'src/store/store.service'

import { CategoryController } from './category.controller'
import { CategoryService } from './category.service'

@Module({
	imports: [MediaModule, SlugModule],
	controllers: [CategoryController],
	providers: [CategoryService, MessagesService, StoreService],
	exports: [CategoryService]
})
export class CategoryModule {}
