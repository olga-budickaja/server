import { Controller, Get, Param, Patch, Query } from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { CurrentUser } from './decorators/user.decorator'
import { UserService } from './user.service'

@Controller('users')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Auth()
	@Roles('ADMIN', 'MANAGER')
	@Get()
	async getUsers(
		@Query('page') page?: number,
		@Query('limit') limit?: number
	) {
		return this.userService.findAll({ page, limit })
	}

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
