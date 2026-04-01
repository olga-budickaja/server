import { Module } from '@nestjs/common'
import { BreadcrumbModule } from 'src/breadcrumb/breadcrumb.module'
import { MessagesService } from 'src/languages/messages/messages.service'

import { AttributeController } from './attribute.controller'
import { AttributeService } from './attribute.service'

@Module({
	imports: [BreadcrumbModule],
	controllers: [AttributeController],
	providers: [AttributeService, MessagesService],
	exports: [AttributeService]
})
export class AttributeModule {}
