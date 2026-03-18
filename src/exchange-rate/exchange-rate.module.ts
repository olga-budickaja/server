import { Module } from '@nestjs/common'
import { MessagesModule } from 'src/languages/messages/messages.module'

import { ExchangeRateController } from './exchange-rate.controller'
import { ExchangeRateService } from './exchange-rate.service'

@Module({
	imports: [MessagesModule],
	controllers: [ExchangeRateController],
	providers: [ExchangeRateService]
})
export class ExchangeRateModule {}
