import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Patch,
	Put,
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { RemoveStoreStaffDto } from './dto/remove-store-staff.dto'
import { UpdateStoreDto } from './dto/update-store.dto'
import { StoreService } from './store.service'
import type { StoreRequest } from './types/request-store.type'

@Controller(':storeSlug')
export class StoreController {
	constructor(private readonly storeService: StoreService) {}

	@Auth()
	@Get()
	async getById(
		@Req() req: StoreRequest,
		@CurrentUser('id')
		userId: string,
		@Lang() lang: string
	) {
		return this.storeService.getById(req.storeId, userId, lang)
	}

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
	@HttpCode(201)
	@Auth()
	@Put('edit')
	async update(
		@Req() req: StoreRequest,
		@Body() dto: UpdateStoreDto,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.update(userId, req.storeId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Delete('delete')
	async delete(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.delete(req.storeId, userId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Auth()
	@Roles('ADMIN')
	@Patch('add-staff')
	async addStaff(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Body() dto: RemoveStoreStaffDto
	) {
		const result = await this.storeService.addStaff(
			req.storeId,
			userId,
			dto,
			lang
		)
		return { added: result.count }
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Auth()
	@Roles('ADMIN')
	@Patch('remove-staff')
	async removeStaff(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Body() dto: RemoveStoreStaffDto
	) {
		const result = await this.storeService.removeStaff(
			req.storeId,
			userId,
			dto,
			lang
		)
		return { removed: result.count }
	}
}
