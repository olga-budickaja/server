import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { CloudinaryModule } from 'src/library/cloudinary/cloudinary.module'

import { MediaController } from './media.controller'
import { MediaService } from './media.service'

@Module({
	imports: [CloudinaryModule],
	controllers: [MediaController],
	providers: [MediaService, PrismaService, MessagesService],
	exports: [MediaService]
})
export class MediaModule {}
