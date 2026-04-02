import { Module } from '@nestjs/common'
import { MessagesModule } from 'src/languages/messages/messages.module'
import { GeminiModule } from 'src/libs/gemini/gemini.module'
import { StoreModule } from 'src/store/store.module'

import { SeoController } from './seo.controller'
import { SeoService } from './seo.service'

@Module({
	imports: [MessagesModule, GeminiModule, StoreModule],
	controllers: [SeoController],
	providers: [SeoService],
	exports: [SeoService]
})
export class SeoModule {}
