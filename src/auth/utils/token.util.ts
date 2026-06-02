import { JwtService } from '@nestjs/jwt'
import { Response } from 'express'
import type { EnumLanguage } from 'src/generated/prisma/enums'
import {
	EXPIRE_DAY_REFRESH_TOKEN,
	REFRESH_TOKEN_NAME
} from 'src/core/constants/token.constant'
import { RedisService } from 'src/libs/redis/redis.service'

const REFRESH_DAYS = Number(EXPIRE_DAY_REFRESH_TOKEN)
const ACCESS_TOKEN_TTL = '15m'

export function addRefreshTokenToResponse(res: Response, refreshToken: string) {
	const expiresIn = new Date()
	expiresIn.setDate(expiresIn.getDate() + REFRESH_DAYS)

	res.cookie(REFRESH_TOKEN_NAME, refreshToken, {
		httpOnly: true,
		domain: process.env.SERVER_DOMAIN,
		expires: expiresIn,
		secure: true,
		sameSite: 'none',
		maxAge: 1000 * 60 * 60 * 24 * REFRESH_DAYS
	})
}

export async function issueTokens(
	jwt: JwtService,
	redisService: RedisService,
	userId: string,
	userLanguage: EnumLanguage
) {
	const payload = { id: userId, language: userLanguage }

	const accessToken = jwt.sign(payload, { expiresIn: ACCESS_TOKEN_TTL })
	const refreshToken = jwt.sign(payload, {
		expiresIn: `${REFRESH_DAYS}d`
	})

	await redisService.set(
		`refresh:${userId}:${refreshToken}`,
		'valid',
		60 * 60 * 24 * REFRESH_DAYS
	)

	return { accessToken, refreshToken }
}
