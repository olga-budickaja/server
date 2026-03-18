import { Body, Controller, Get, Patch, Query } from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { SlugEntity } from 'src/slug/decorators/slug-entity.decorator'

import { CurrentUser } from './decorators/user.decorator'
import { UpdateUserDto } from './dto/update-user.dto'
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
	@Patch('update')
	update(
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateUserDto,
		@Lang() lang: string
	) {
		return this.userService.update(userId, dto, lang)
	}

	@Auth()
	@Patch('profile/favorites/:productSlug')
	async toggleFavorite(
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string
	) {
		return this.userService.toggleFavorite(productId, userId, lang)
	}
}
