import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { CloudinaryProvider } from './cloudinary.provider'
import { CloudinaryService } from './cloudinary.service'

@Module({
	imports: [ConfigModule, MessagesModule],
	providers: [CloudinaryProvider, CloudinaryService],
	exports: [CloudinaryService]
})
export class CloudinaryModule {}
