import { Controller, Get, Param, Patch } from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { CurrentUser } from './decorators/user.decorator'
import { UserService } from './user.service'

@Controller('users')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Auth()
	@Get('profile')
	async getProfile(@CurrentUser('id') id: string, @Lang() lang: string) {
		return this.userService.getById(id, lang)
	}

	@Auth()
	@Patch('profile/favorites/:productId')
	async toggleFavorite(
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Param('productId') productId: string
	) {
		return this.userService.toggleFavorite(productId, userId, lang)
	}
}
