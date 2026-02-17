import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AuthModule } from './auth/auth.module'
import { LanguageModule } from './i18n/i18n.module'
import { MessagesModule } from './i18n/messages/messages.module'
import { UserModule } from './user/user.module'

@Module({
	imports: [
		ConfigModule.forRoot(),
		LanguageModule,
		MessagesModule,
		AuthModule,
		UserModule
	]
})
export class AppModule {}
