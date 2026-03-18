import {
	BadRequestException,
	Body,
	Controller,
	Post,
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'

import { Auth } from '../decorators/auth.decorator'
import { NewPasswordDto } from './dto/new-password.dto'
import { ResetPasswordDto } from './dto/reset-password.dto'
import { RecoveryService } from './recovery.service'

@Controller(':storeSlug/recovery')
export class RecoveryController {
	constructor(private readonly recoveryService: RecoveryService) {}

	@Auth()
	@UsePipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				const formatted = errors.map(err => ({
					property: err.property,
					constraints: err.constraints,
					children: err.children
				}))
				return new BadRequestException({
					message: 'Validation failed',
					errors: formatted
				})
			}
		})
	)
	@Post('new-password')
	async newPassword(@Lang() lang: string, @Body() dto: NewPasswordDto) {
		return this.recoveryService.newPassword(dto, lang)
	}

	@Auth()
	@Post('reset')
	async resetPassword(
		@Lang() lang: string,
		@Req() req: StoreRequest,
		@Body() dto: ResetPasswordDto
	) {
		return this.recoveryService.resetPassword(req.storeId, dto, lang)
	}
}
