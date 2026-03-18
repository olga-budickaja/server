import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { CloudinaryModule } from 'src/libs/cloudinary/cloudinary.module'

import { MediaController } from './media.controller'
import { MediaService } from './media.service'

@Module({
	imports: [CloudinaryModule],
	controllers: [MediaController],
	providers: [MediaService, MessagesService],
	exports: [MediaService]
})
export class MediaModule {}
