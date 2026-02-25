import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Post,
	Req,
	Res,
	UnauthorizedException,
	UseGuards,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import type { Request, Response } from 'express'
import { MessagesService } from 'src/languages/messages/messages.service'

import { Lang } from '../languages/decorators/lang.decorator'
import { AuthService } from './auth.service'
import { Auth } from './decorators/auth.decorator'
import { Roles } from './decorators/role.decorstor'
import { AuthDto } from './dto/auth.dto'

@Controller('auth')
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly messageService: MessagesService
	) {}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('login')
	async login(
		@Body() dto: AuthDto,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } = await this.authService.login(
			dto,
			lang
		)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return response
	}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('login/access-token')
	async getNewToken(
		@Req() req: Request,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response
	) {
		const refreshTokenFromCookies = req.cookies[
			this.authService.REFRESH_TOKEN_NAME
		] as string | undefined

		if (!refreshTokenFromCookies) {
			this.authService.removeRefreshTokenFromResponce(res)
			throw new UnauthorizedException(
				this.messageService.invalidToken('refresh', lang)
			)
		}

		const tokens = await this.authService.getNewTokens(
			refreshTokenFromCookies,
			lang
		)

		if (!tokens) {
			this.authService.removeRefreshTokenFromResponce(res)
			throw new UnauthorizedException(
				this.messageService.invalidToken('refresh', lang)
			)
		}

		const { refreshToken, ...response } = tokens
		this.authService.addRefreshTokenToResponce(res, refreshToken)
		return response
	}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('register')
	async register(
		@Body() dto: AuthDto,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } = await this.authService.register(
			dto,
			lang
		)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return response
	}

	@Auth()
	@HttpCode(200)
	@Post('logout')
	// eslint-disable-next-line @typescript-eslint/require-await
	async logout(@Res({ passthrough: true }) res: Response) {
		this.authService.removeRefreshTokenFromResponce(res)

		return true
	}

	@Get('google')
	@UseGuards(AuthGuard('google'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async googleAuth(@Req() _req) {}

	@Get('google/callback')
	@UseGuards(AuthGuard('google'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async googleAuthRedirect(
		@Lang() lang: string,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, lang)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@Get('pinterest/callback')
	@UseGuards(AuthGuard('pinterest'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async pinterestAuthRedirect(
		@Lang() lang: string,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, lang)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@Get('pinterest')
	@UseGuards(AuthGuard('pinterest'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async pinterestAuth(@Req() _req) {}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'MANAGER')
	@Delete(':userId')
	async delete(@Param('userId') userIdId: string, @Lang() lang: string) {
		return this.authService.deleteUser(userIdId, lang)
	}
}
