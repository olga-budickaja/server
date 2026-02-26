import { Injectable } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MailService } from 'src/libs/mail/mail.service'

import { ResetPasswordDto } from './dto/reset-password.dto'

@Injectable()
export class RecoveryService {
	public constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
		private readonly messageService: MessagesService
	) {}

	async resetPassword(dto: ResetPasswordDto) {
		const { email } = dto

		const user = await this.prismaService.user.findUnique({
			where: { email }
		})
	}
}
