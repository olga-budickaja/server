import {
	Body,
	Controller,
	Get,
	HttpCode,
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
import { I18n, I18nContext } from 'nestjs-i18n'
import { MessagesService } from 'src/i18n/messages/messages.service'

import { AuthService } from './auth.service'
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
		@I18n() i18n: I18nContext,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } = await this.authService.login(
			dto,
			i18n.lang
		)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return response
	}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('login/access-token')
	async getNewToken(
		@Req() req: Request,
		@I18n() i18n: I18nContext,
		@Res({ passthrough: true }) res: Response
	) {
		const refreshTokenFromCookies = req.cookies[
			this.authService.REFRESH_TOKEN_NAME
		] as string | undefined

		if (!refreshTokenFromCookies) {
			this.authService.removeRefreshTokenFromResponce(res)
			throw new UnauthorizedException(
				this.messageService.invalidToken('refresh', i18n.lang)
			)
		}

		const { refreshToken, ...response } =
			await this.authService.getNewTokens(
				refreshTokenFromCookies,
				i18n.lang
			)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return response
	}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('register')
	async register(
		@Body() dto: AuthDto,
		@I18n() i18n: I18nContext,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } = await this.authService.register(
			dto,
			i18n.lang
		)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return response
	}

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
		@I18n() i18n: I18nContext,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, i18n.lang)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@Get('pinterest/callback')
	@UseGuards(AuthGuard('google'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async pinterestAuthRedirect(
		@I18n() i18n: I18nContext,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, i18n.lang)

		this.authService.addRefreshTokenToResponce(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@Get('pinterest')
	@UseGuards(AuthGuard('pinterest'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async pinterestAuth(@Req() _req) {}
}
