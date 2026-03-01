import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { PrismaService } from 'prisma.service'

import { MailService } from '../mail/mail.service'
import { CronService } from './cron.service'

@Module({
	imports: [ScheduleModule.forRoot()],
	providers: [CronService, PrismaService, MailService]
})
export class CronModule {}
