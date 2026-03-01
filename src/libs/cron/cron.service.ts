import { Injectable } from '@nestjs/common'
import { PrismaService } from 'prisma.service'

import { MailService } from '../mail/mail.service'
import { Cron } from '@nestjs/schedule'

@Injectable()
export class CronService {
	constructor(
		public readonly prismaService: PrismaService,
		public readonly mailService: MailService
    ) { }

    // @Cron("")
}
