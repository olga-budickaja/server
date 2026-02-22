import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ColorController } from './color.controller'
import { ColorService } from './color.service'

@Module({
	controllers: [ColorController],
	providers: [ColorService, PrismaService, MessagesService]
})
export class ColorModule {}
