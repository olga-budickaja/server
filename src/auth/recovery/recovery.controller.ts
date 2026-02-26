import {
	BadRequestException,
	Body,
	Controller,
	Param,
	Post,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { Auth } from '../decorators/auth.decorator'
import { NewPasswordDto } from './dto/new-password.dto'
import { ResetPasswordDto } from './dto/reset-password.dto'
import { RecoveryService } from './recovery.service'

@Controller('recovery')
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
	@Post(':storeId/reset')
	async resetPassword(
		@Lang() lang: string,
		@Param('storeId') storeId: string,
		@Body() dto: ResetPasswordDto
	) {
		return this.recoveryService.resetPassword(storeId, dto, lang)
	}
}
