import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { ColorController } from './color.controller'
import { ColorService } from './color.service'

@Module({
	imports: [MediaModule],
	controllers: [ColorController],
	providers: [ColorService, MessagesService, StoreService]
})
export class ColorModule {}
