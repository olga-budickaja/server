import {
	BadRequestException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import type { Request, Response } from 'express'
import { PrismaService } from 'prisma.service'
import { RedisService } from 'src/core/redis/redis.service'
import { EnumLanguage } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { ResourceType } from 'src/languages/types/language.type'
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
		private readonly redisService: RedisService,
		private readonly jwt: JwtService,
		private readonly userService: UserService,
		private readonly prisma: PrismaService,
		private readonly configService: ConfigService
	) {}

	async login(dto: AuthDto, lang: string = 'en') {
		const user = await this.validateUser(dto, lang)

		const tokens = await this.issueTokens(user.id, user.language)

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

		const tokens = await this.issueTokens(user.id, EnumLanguage.EN)

		return { user, ...tokens }
	}

	async logout(refreshToken: string, lang: string) {
		let payload: { id: string }

		try {
			payload = await this.jwt.verifyAsync(refreshToken)
		} catch {
			throw new UnauthorizedException(
				this.messagesService.invalidToken('refresh', lang)
			)
		}

		await this.redisService.del(`refresh:${payload.id}:${refreshToken}`)
	}

	async deleteUser(userId: string, lang: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId }
		})

		if (!user) {
			throw new NotFoundException(
				this.messagesService.notFound('user', lang)
			)
		}

		const redisClient = this.redisService.getClient()

		const stream = redisClient.scanStream({
			match: `refresh:${userId}:*`,
			count: 100
		})

		const keysToDelete: string[] = []

		await new Promise<void>((resolve, reject) => {
			stream.on('data', (keys: string[]) => {
				if (keys.length) {
					keysToDelete.push(...keys)
				}
			})

			stream.on('end', resolve)
			stream.on('error', reject)
		})

		if (keysToDelete.length) {
			await this.redisService.del(keysToDelete)
		}

		await this.prisma.user.delete({
			where: { id: userId }
		})

		const message = this.messagesService.action(
			'delete',
			ResourceType.USER,
			lang,
			'genitive'
		)

		return { message }
	}

	async getNewTokens(refreshToken: string, lang: string = 'en') {
		let payload: { id: string }

		try {
			payload = await this.jwt.verifyAsync(refreshToken)
		} catch {
			throw new UnauthorizedException(
				this.messagesService.invalidToken('refresh', lang)
			)
		}

		const stored = await this.redisService.get(
			`refresh:${payload.id}:${refreshToken}`
		)

		if (!stored) {
			throw new UnauthorizedException(
				this.messagesService.invalidToken('refresh', lang)
			)
		}

		await this.redisService.del(`refresh:${payload.id}:${refreshToken}`)

		const user = await this.userService.getById(payload.id, lang)

		if (!user) {
			throw new UnauthorizedException(
				this.messagesService.notFound('user', lang)
			)
		}

		return this.issueTokens(user.id, user.language)
	}

	async issueTokens(userId: string, userLanguage: EnumLanguage) {
		const data = { id: userId, language: userLanguage }

		const accessToken = this.jwt.sign(data, {
			expiresIn: '1h'
		})

		const refreshToken = this.jwt.sign(data, {
			expiresIn: '7d'
		})

		await this.redisService.set(
			`refresh:${userId}:${refreshToken}`,
			'valid',
			60 * 60 * 24 * 7
		)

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

		if (!user.isVerify) {
			throw new UnauthorizedException(
				this.messagesService.notVerified(lang)
			)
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

		const tokens = await this.issueTokens(user.id, user.language)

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
			sameSite: 'none',
			maxAge: 1000 * 60 * 15
		})
	}

	removeRefreshTokenFromResponce(res: Response) {
		res.cookie(this.REFRESH_TOKEN_NAME, '', {
			httpOnly: true,
			domain: this.configService.get('SERVER_DOMAIN'),
			expires: new Date(0),
			secure: true,
			sameSite: 'none',
			maxAge: 1000 * 60 * 15
		})
	}
}
