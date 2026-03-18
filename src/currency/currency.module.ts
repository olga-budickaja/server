import { Module } from '@nestjs/common'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { CurrencyController } from './currency.controller'
import { CurrencyService } from './currency.service'

@Module({
	imports: [MessagesModule],
	controllers: [CurrencyController],
	providers: [CurrencyService]
})
export class CurrencyModule {}
