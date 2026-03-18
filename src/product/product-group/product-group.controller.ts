import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Post,
	Put,
	Query,
	Req,
	UseInterceptors,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CreateSlugs } from 'src/slug/decorators/create-slug.decorator'
import { SlugEntity } from 'src/slug/decorators/slug-entity.decorator'
import { SlugInterceptor } from 'src/slug/interceptors/slug.interceptor'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { ProductGroupDto } from './dto/product-group.dto'
import { ProductGroupService } from './product-group.service'

@Controller(':storeSlug/product-groups')
export class ProductGroupController {
	constructor(private readonly productGroupService: ProductGroupService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get()
	async getByStoreId(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10

		return this.productGroupService.getByStoreId(
			req.storeId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':productSlug')
	async getProductId(
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@Lang() lang: string
	) {
		return this.productGroupService.getByProductId(productId, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:productId')
	async getById(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		id: string,
		@Lang() lang: string
	) {
		return this.productGroupService.getById(id, req.storeId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PRODUCT })
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: ProductGroupDto,
		@Lang() lang: string
	) {
		return this.productGroupService.create(req.storeId, userId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':productSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PRODUCT })
	async update(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		id: string,
		@Body() dto: ProductGroupDto,
		@Lang() lang: string
	) {
		return this.productGroupService.update(id, req.storeId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':productSlug')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		id: string,
		@Lang() lang: string
	) {
		return this.productGroupService.delete(req.storeId, id, lang)
	}
}
