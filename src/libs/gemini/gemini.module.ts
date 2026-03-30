import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { GeminiService } from './gemini.service'

@Module({
	imports: [ConfigModule, MessagesModule],
	providers: [GeminiService],
	exports: [GeminiService]
})
export class GeminiModule {}
