import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { hash } from 'argon2'
import type { Request } from 'express'
import { PrismaService } from 'prisma.service'
import { TokenType } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MailService } from 'src/libs/mail/mail.service'

import { generateToken } from '../utils/generate-token.util'
import { NewPasswordDto } from './dto/new-password.dto'
import { ResetPasswordDto } from './dto/reset-password.dto'

@Injectable()
export class RecoveryService {
	public constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
		private readonly messageService: MessagesService
	) {}

	async resetPassword(storeId: string, dto: ResetPasswordDto, lang: string) {
		const { email } = dto

		const user = await this.prismaService.user.findUnique({
			where: { email }
		})

		if (!user) {
			throw new NotFoundException(
				this.messageService.notFound('user', lang)
			)
		}

		const resetToken = await generateToken(
			this.prismaService,
			user.id,
			TokenType.PASSWORD_RESET
		)

		await this.mailService.sendRecoveryPassword(
			storeId,
			user.email,
			resetToken.token,
			lang
		)

		return true
	}

	async newPassword(dto: NewPasswordDto, lang: string) {
		const { password, token } = dto

		const existingToken = await this.prismaService.token.findUnique({
			where: {
				token,
				type: TokenType.PASSWORD_RESET
			}
		})

		if (!existingToken) {
			throw new NotFoundException(
				this.messageService.notFound('token', lang)
			)
		}

		const hasExpired = new Date(existingToken.expiresIn) < new Date()

		if (hasExpired) {
			throw new BadRequestException(
				this.messageService.invalidToken('expired', lang)
			)
		}

		await this.prismaService.user.update({
			where: {
				id: existingToken.userId
			},
			data: {
				password: await hash(password)
			}
		})

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.PASSWORD_RESET
			}
		})

		return true
	}

	async sendBootstrapToken(userId: string, lang: string) {
		const token = await generateToken(
			this.prismaService,
			userId,
			TokenType.ADMIN_VERIFY,
			true
		)

		await this.mailService.sendCreateAdmin(
			token.user.email,
			token.token,
			lang
		)
	}
}
