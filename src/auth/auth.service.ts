import {
	BadRequestException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { EnumLanguage } from '@prisma/client'
import type { Request, Response } from 'express'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { UserService } from 'src/user/user.service'

import { AuthDto } from './dto/auth.dto'

interface OAuthUser {
	email: string
	name?: string
	picture?: string
}

@Injectable()
export class AuthService {
	EXPIRE_DAY_REFRESH_TOKEN = 1
	REFRESH_TOKEN_NAME = 'refreshToken'

	constructor(
		private readonly messagesService: MessagesService,
		private readonly jwt: JwtService,
		private readonly userService: UserService,
		private readonly prisma: PrismaService,
		private readonly configService: ConfigService
	) {}

	async login(dto: AuthDto, lang: string = 'en') {
		const user = await this.validateUser(dto, lang)

		const tokens = this.issueTokens(user.id, user.language)

		return { user, ...tokens }
	}

	async register(dto: AuthDto, lang: string = 'en') {
		const oldUser = await this.userService

			.getByEmail(dto.email, lang)
			.catch(() => null)

		if (oldUser) {
			const message = this.messagesService.alreadyExists('user', lang)
			throw new BadRequestException(message)
		}

		const user = await this.userService.create(dto)

		const tokens = this.issueTokens(user.id, EnumLanguage.EN)

		return { user, ...tokens }
	}

	async getNewTokens(refreshToken: string, lang: string = 'en') {
		const result = await this.jwt.verifyAsync<{ id: string }>(refreshToken)

		if (!result) {
			const message = this.messagesService.invalidToken('refresh', lang)
			throw new UnauthorizedException(message)
		}

		const user = await this.userService.getById(result.id, lang)

		if (!user) {
			throw new UnauthorizedException(
				this.messagesService.invalidToken('refresh', lang)
			)
		}

		const tokens = this.issueTokens(user.id, user.language)

		return { user, ...tokens }
	}

	issueTokens(userId: string, userLanguage: EnumLanguage) {
		const data = { id: userId, language: userLanguage }

		const accessToken = this.jwt.sign(data, {
			expiresIn: '1h'
		})

		const refreshToken = this.jwt.sign(data, {
			expiresIn: '7d'
		})

		return {
			accessToken,
			refreshToken
		}
	}

	private async validateUser(dto: AuthDto, lang: string) {
		const user = await this.prisma.user.findUnique({
			where: {
				email: dto.email
			}
		})

		if (!user) {
			const message = this.messagesService.notFound('user', lang)
			throw new NotFoundException(message)
		}

		return user
	}

	async validateOAuthLogin(req: Request, lang: string = 'en') {
		if (!req.user || !('email' in req.user)) {
			const message = this.messagesService.notFound('user', lang)
			throw new NotFoundException(message)
		}
		const oauthUser = req.user as OAuthUser

		let user = await this.userService
			.getByEmail(oauthUser.email, lang)
			.catch(() => null)

		if (!user) {
			user = await this.prisma.user.create({
				data: {
					email: oauthUser.email,
					name: oauthUser.name,
					picture: oauthUser.picture
				},
				include: {
					stores: true,
					favorites: true,
					orders: true
				}
			})
		}

		const tokens = this.issueTokens(user.id, user.language)

		return { user, ...tokens }
	}

	addRefreshTokenToResponce(res: Response, refreshToken: string) {
		const expiresIn = new Date()

		expiresIn.setDate(expiresIn.getDate() + this.EXPIRE_DAY_REFRESH_TOKEN)

		res.cookie(this.REFRESH_TOKEN_NAME, refreshToken, {
			httpOnly: true,
			domain: this.configService.get('SERVER_DOMAIN'),
			expires: expiresIn,
			secure: true,
			sameSite: 'none'
		})
	}

	removeRefreshTokenFromResponce(res: Response) {
		res.cookie(this.REFRESH_TOKEN_NAME, '', {
			httpOnly: true,
			domain: this.configService.get('SERVER_DOMAIN'),
			expires: new Date(0),
			secure: true,
			sameSite: 'none'
		})
	}
}
