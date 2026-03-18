import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'

import { AttributeController } from './attribute.controller'
import { AttributeService } from './attribute.service'

@Module({
	controllers: [AttributeController],
	providers: [AttributeService, MessagesService],
	exports: [AttributeService]
})
export class AttributeModule {}
