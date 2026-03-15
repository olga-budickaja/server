import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
	Put,
	Query,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { CreateStoreDto } from './dto/create-store.dto'
import { RemoveStoreStaffDto } from './dto/remove-store-staff.dto'
import { UpdateStoreDto } from './dto/update-store.dto'
import { StoreService } from './store.service'

@Controller('stores')
export class StoreController {
	constructor(private readonly storeService: StoreService) {}

	@Auth()
	@Get()
	async getAll(
		@CurrentUser('id') userId: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10

		return this.storeService.getAll(userId, pageNumber, limitNumber)
	}

	@Get(':storeId')
	async getById(
		@Param('storeId') storeId: string,
		@CurrentUser('id')
		userId: string,
		@Lang() lang: string
	) {
		return this.storeService.getById(storeId, userId, lang)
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
	@Roles('ADMIN')
	@Post()
	async create(
		@Body() dto: CreateStoreDto,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.create(dto, userId, lang)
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
	@Put('edit/:storeId')
	async update(
		@Param('storeId') storeId: string,
		@Body() dto: UpdateStoreDto,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.update(userId, storeId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Delete('delete/:storeId')
	async delete(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.delete(storeId, userId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(200)
	@Auth()
	@Roles('ADMIN')
	@Patch(':storeId/add-staff')
	async addStaff(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Body() dto: RemoveStoreStaffDto
	) {
		const result = await this.storeService.addStaff(
			storeId,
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
	@Patch(':storeId/remove-staff')
	async removeStaff(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Body() dto: RemoveStoreStaffDto
	) {
		const result = await this.storeService.removeStaff(
			storeId,
			userId,
			dto,
			lang
		)
		return { removed: result.count }
	}
}
