import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule'
import { PrismaService } from 'src/libs/prisma/prisma.service'



import { MailService } from '../mail/mail.service';











@Injectable()
export class CronService {
	constructor(
		public readonly prismaService: PrismaService,
		public readonly mailService: MailService
    ) { }

    // @Cron("")
}
