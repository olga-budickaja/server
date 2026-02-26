import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import {
	EXPIRE_DAY_REFRESH_TOKEN,
	REFRESH_TOKEN_NAME
} from 'src/core/constants/token.constant'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { addRefreshTokenToResponse } from '../utils/token.util'
import { VerificationDto } from './dto/verification.dto'
import { VerificationService } from './verification.service'

@Controller('verification')
export class VerificationController {
	constructor(private readonly verificationService: VerificationService) {}

	@HttpCode(200)
	@Post()
	async verify(
		@Req() req: Request,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response,
		@CurrentUser('id') userId: string,
		@Body() dto: VerificationDto
	) {
		const { refreshToken, user, message } =
			await this.verificationService.verify(req, dto, lang)

		addRefreshTokenToResponse(
			res,
			refreshToken,
			Number(EXPIRE_DAY_REFRESH_TOKEN),
			REFRESH_TOKEN_NAME
		)

		return { user, message }
	}
}
