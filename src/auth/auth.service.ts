import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { hash, verify } from 'argon2'
import type { Request, Response } from 'express'
import { PrismaService } from 'prisma.service'
import {
	EXPIRE_DAY_REFRESH_TOKEN,
	REFRESH_TOKEN_NAME
} from 'src/core/constants/token.constant'
import { AuthProvider, EnumUserRole } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { ResourceType } from 'src/languages/types/language.type'
import { RedisService } from 'src/libs/redis/redis.service'
import { UserService } from 'src/user/user.service'

import { AuthDto } from './dto/auth.dto'
import { issueTokens } from './utils/token.util'
import { VerificationService } from './verification/verification.service'

interface OAuthUser {
	email: string
	name?: string
	picture?: string
}

@Injectable()
export class AuthService {
	constructor(
		private readonly messagesService: MessagesService,
		private readonly redisService: RedisService,
		private readonly jwt: JwtService,
		private readonly verificationService: VerificationService,
		private readonly userService: UserService,
		private readonly prisma: PrismaService,
		private readonly configService: ConfigService
	) {}
	async loginAdmin(dto: AuthDto, lang: string = 'en') {
		const user = await this.validateUser(dto, lang)

		if (user.role !== EnumUserRole.ADMIN) {
			throw new ForbiddenException(
				this.messagesService.required('admin', lang)
			)
		}

		await this.prisma.user.update({
			where: { id: user.id },
			data: {
				isVerify: true,
				role: EnumUserRole.ADMIN
			}
		})

		const tokens = await issueTokens(
			this.jwt,
			this.redisService,
			user.id,
			user.language
		)

		return { user, ...tokens }
	}

	async registerAdmin(dto: AuthDto) {
		const isEmpty = await this.isSystemEmpty()

		if (!isEmpty) {
			throw new ForbiddenException('System already initialized')
		}

		const user = await this.prisma.user.create({
			data: {
				name: dto.name,
				email: dto.email,
				password: await hash(dto.password),
				role: EnumUserRole.ADMIN
			}
		})

		await this.verificationService.sendBootstrapToken(user.id, 'en')

		return { message: 'Check your email' }
	}

	async login(dto: AuthDto, lang: string = 'en') {
		const user = await this.validateUser(dto, lang)

		const tokens = await issueTokens(
			this.jwt,
			this.redisService,
			user.id,
			user.language
		)

		return { user, ...tokens }
	}

	async register(storeId: string, dto: AuthDto, lang: string = 'en') {
		const oldUser = await this.userService
			.getByEmail(dto.email, lang)
			.catch(() => null)

		if (oldUser) {
			const message = this.messagesService.alreadyExists('user', lang)
			throw new BadRequestException(message)
		}

		const user = await this.userService.create(dto)

		await this.verificationService.sendVerificationToken(
			user.id,
			storeId,
			lang
		)

		return user
	}

	async logout(refreshToken: string, res: Response, lang: string) {
		let payload: { id: string }

		try {
			payload = await this.jwt.verifyAsync(refreshToken)
		} catch {
			throw new UnauthorizedException(
				this.messagesService.invalidToken('refresh', lang)
			)
		}

		await this.redisService.del(`refresh:${payload.id}:${refreshToken}`)
		this.removeRefreshTokenFromResponce(res)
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

		return await issueTokens(
			this.jwt,
			this.redisService,
			user.id,
			user.language
		)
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

		if (user.provider !== AuthProvider.LOCAL) {
			if (!user.password) {
				throw new UnauthorizedException(
					this.messagesService.conflict('not-valid-password', lang)
				)
			}
			const isPasswordValid = await verify(user.password, dto.password)

			if (!isPasswordValid) {
				throw new UnauthorizedException(
					this.messagesService.conflict('not-valid-password', lang)
				)
			}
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
					picture: oauthUser.picture,
					isVerify: true,
					provider: AuthProvider.EXTERNAL
				},
				include: {
					stores: true,
					favorites: true,
					orders: true
				}
			})
		}

		const tokens = await issueTokens(
			this.jwt,
			this.redisService,
			user.id,
			user.language
		)

		return { user, ...tokens }
	}

	removeRefreshTokenFromResponce(res: Response) {
		res.cookie(REFRESH_TOKEN_NAME, '', {
			httpOnly: true,
			domain: this.configService.get('SERVER_DOMAIN'),
			expires: new Date(0),
			secure: true,
			sameSite: 'none',
			maxAge: 1000 * 60 * 60 * 24 * Number(EXPIRE_DAY_REFRESH_TOKEN)
		})
	}

	private async isSystemEmpty() {
		const usersCount = await this.prisma.user.count()
		const storesCount = await this.prisma.store.count()

		return usersCount === 0 && storesCount === 0
	}
}
