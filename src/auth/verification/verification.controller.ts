import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import { Lang } from 'src/languages/decorators/lang.decorator'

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
		@Body() dto: VerificationDto
	) {
		const { refreshToken, user, message } =
			await this.verificationService.verify(req, dto, lang)

		addRefreshTokenToResponse(res, refreshToken)

		return { user, message }
	}
}
