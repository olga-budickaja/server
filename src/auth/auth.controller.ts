import {
	BadRequestException,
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
import { REFRESH_TOKEN_NAME } from 'src/core/constants/token.constant'
import type { User } from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { Lang } from '../languages/decorators/lang.decorator'
import { AuthService } from './auth.service'
import { Auth } from './decorators/auth.decorator'
import { Roles } from './decorators/role.decorstor'
import { AuthDto } from './dto/auth.dto'
import { ChangeEmailDto } from './dto/change-email.dto'
import { ChangePasswordDto } from './dto/change-password.dto'
import { addRefreshTokenToResponse } from './utils/token.util'

@Controller('auth')
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly messageService: MessagesService
	) {}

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

		addRefreshTokenToResponse(res, refreshToken)

		return response
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post('login/access-token')
	async getNewToken(
		@Req() req: Request,
		@Lang() lang: string,
		@Res({ passthrough: true }) res: Response
	) {
		const refreshTokenFromCookies = req.cookies[REFRESH_TOKEN_NAME] as
			| string
			| undefined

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
		addRefreshTokenToResponse(res, refreshToken)
		return response
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post(':storeId/register')
	async register(
		@Param('storeId') storeId: string,
		@Body() dto: AuthDto,
		@Lang() lang: string
	) {
		return await this.authService.register(storeId, dto, lang)
	}

	@Auth()
	@UsePipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				const formatted = errors.map(err => ({
					property: err.property,
					constraints: Object.fromEntries(
						Object.entries(err.constraints || {}).map(
							([key, value]) => {
								const val = value as
									| string
									| ((args: any) => string) // явне приведення
								return [
									key,
									typeof val === 'function'
										? val({} as any)
										: val
								]
							}
						)
					),
					children: err.children
				}))

				return new BadRequestException({
					message: 'Validation failed',
					errors: formatted
				})
			}
		})
	)
	@HttpCode(200)
	@Post(':storeId/change-email')
	async changeEmail(
		@Param('storeId') storeId: string,
		@CurrentUser() user: User,
		@Body() dto: ChangeEmailDto,
		@Lang() lang: string
	) {
		return await this.authService.changeEmail(storeId, user, dto, lang)
	}

	@Auth()
	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post(':storeId/change-password')
	async changePassword(
		@Param('storeId') storeId: string,
		@CurrentUser() user: User,
		@Body() dto: ChangePasswordDto,
		@Lang() lang: string
	) {
		return await this.authService.changePassword(user, storeId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Post('bootstrap-register')
	async registerAdmin(@Body() dto: AuthDto) {
		return await this.authService.registerAdmin(dto)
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
	async googleAuthRedirect(
		@Lang() lang: string,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, lang)

		addRefreshTokenToResponse(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@Get('facebook')
	@UseGuards(AuthGuard('facebook'))
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	async faceitAuth(@Req() _req) {}

	@Get('facebook/callback')
	@UseGuards(AuthGuard('facebook'))
	async faceitAuthRedirect(
		@Lang() lang: string,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, ...response } =
			await this.authService.validateOAuthLogin(req, lang)

		addRefreshTokenToResponse(res, refreshToken)

		return res.redirect(
			`${process.env.CLIENT_URL}/dashboard?accessToken=${response.accessToken}`
		)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'MANAGER')
	@Delete(':userId')
	async delete(@Param('userId') userIdId: string, @Lang() lang: string) {
		return this.authService.deleteUser(userIdId, lang)
	}
}
