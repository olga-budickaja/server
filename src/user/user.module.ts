import { Module } from '@nestjs/common'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { UserController } from './user.controller'
import { UserService } from './user.service'

@Module({
	imports: [MessagesModule],
	controllers: [UserController],
	providers: [UserService]
})
export class UserModule {}
