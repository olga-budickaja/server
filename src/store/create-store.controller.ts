import {
	BadRequestException,
	Body,
	Controller,
	Get,
	HttpCode,
	Post,
	Query,
	UseInterceptors,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CreateSlugs } from 'src/slug/decorators/create-slug.decorator'
import { SlugInterceptor } from 'src/slug/interceptors/slug.interceptor'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { CreateStoreDto } from './dto/create-store.dto'
import { StoreService } from './store.service'

@Controller('stores')
export class CreateStoreController {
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
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.STORE })
	async create(
		@Body() dto: CreateStoreDto,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.storeService.create(dto, userId, lang)
	}
}
