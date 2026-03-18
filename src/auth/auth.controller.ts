import {
	Body,
	Controller,
	HttpCode,
	Post,
	Res,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import type { Response } from 'express'

import { Lang } from '../languages/decorators/lang.decorator'
import { AuthService } from './auth.service'
import { AuthDto } from './dto/auth.dto'
import { addRefreshTokenToResponse } from './utils/token.util'

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post('bootstrap-login')
	async loginAdmin(
		@Body() dto: AuthDto,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } = await this.authService.login(
			dto,
			lang
		)

		addRefreshTokenToResponse(res, refreshToken)

		return response
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post('bootstrap-register')
	async registerAdmin(@Body() dto: AuthDto) {
		return await this.authService.registerAdmin(dto)
	}
}
