import { Module } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'

import { RecoveryController } from './recovery.controller'
import { RecoveryService } from './recovery.service'

@Module({
	controllers: [RecoveryController],
	providers: [RecoveryService, MessagesService]
})
export class RecoveryModule {}
