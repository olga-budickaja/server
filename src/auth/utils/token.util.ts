import { JwtService } from '@nestjs/jwt'
import { Response } from 'express'
import type { EnumLanguage } from 'src/generated/prisma/enums'
import { RedisService } from 'src/libs/redis/redis.service'

export function addRefreshTokenToResponse(
	res: Response,
	refreshToken: string,
	EXPIRE_DAY_REFRESH_TOKEN: number = 7,
	REFRESH_TOKEN_NAME: string = 'refreshToken'
) {
	const expiresIn = new Date()
	expiresIn.setDate(expiresIn.getDate() + EXPIRE_DAY_REFRESH_TOKEN)

	res.cookie(REFRESH_TOKEN_NAME, refreshToken, {
		httpOnly: true,
		domain: process.env.SERVER_DOMAIN,
		expires: expiresIn,
		secure: true,
		sameSite: 'none',
		maxAge: 1000 * 60 * 60 * 24 * EXPIRE_DAY_REFRESH_TOKEN
	})
}

export async function issueTokens(
	jwt: JwtService,
	redisService: RedisService,
	userId: string,
	userLanguage: EnumLanguage
) {
	const payload = { id: userId, language: userLanguage }

	const accessToken = jwt.sign(payload, { expiresIn: '1h' })
	const refreshToken = jwt.sign(payload, { expiresIn: '7d' })

	// Зберігаємо refreshToken у Redis
	await redisService.set(
		`refresh:${userId}:${refreshToken}`,
		'valid',
		60 * 60 * 24 * 7
	)

	return { accessToken, refreshToken }
}
