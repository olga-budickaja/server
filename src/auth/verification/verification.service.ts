import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Request } from 'express'
import { EnumLanguage, TokenType } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MailService } from 'src/libs/mail/mail.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { RedisService } from 'src/libs/redis/redis.service'

import { generateToken } from '../utils/generate-token.util'
import { issueTokens } from '../utils/token.util'
import { VerificationDto } from './dto/verification.dto'

@Injectable()
export class VerificationService {
	public constructor(
		private readonly prismaService: PrismaService,
		private readonly jwt: JwtService,
		private readonly redisService: RedisService,
		private readonly mailService: MailService,
		private readonly messageService: MessagesService
	) {}

	public async verify(req: Request, dto: VerificationDto, lang: string) {
		const { token } = dto

		const existingToken = await this.prismaService.token.findUnique({
			where: {
				token,
				type: TokenType.EMAIL_VERIFY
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

		const user = await this.prismaService.user.update({
			where: {
				id: existingToken.userId
			},
			data: {
				isVerify: true
			}
		})

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.EMAIL_VERIFY
			}
		})

		const tokens = await issueTokens(
			this.jwt,
			this.redisService,
			existingToken.userId,
			EnumLanguage.EN
		)

		return {
			accessToken: tokens.accessToken,
			refreshToken: tokens.refreshToken,
			user,
			message: this.messageService.verified(lang)
		}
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

		return { message: 'verification success' }
	}

	async sendVerificationToken(userId: string, storeId: string, lang: string) {
		const token = await generateToken(
			this.prismaService,
			userId,
			TokenType.EMAIL_VERIFY
		)

		await this.mailService.sendVerificationToken(
			token.user.email,
			token.token,
			storeId,
			lang
		)

		return { message: 'verification success' }
	}
}
