import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
	Put,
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

import { CategoryService } from './category.service'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto'
import { ReorderCategoryDto } from './dto/reorder-category.dto'

@Controller(':storeSlug/categories')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('all')
	async getAllCategoriesForAdmin(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return await this.categoryService.getAllCategoriesForAdmin(
			req.storeId,
			userId,
			lang
		)
	}

	@Get()
	async getAllCategoriesForFrontend(
		@Req() req: StoreRequest,
		@Lang() lang: string
	) {
		return await this.categoryService.getAllCategoriesForFrontend(
			req.storeId,
			lang
		)
	}

	@Auth()
	@Get('by-id/:categorySlug')
	@Roles('ADMIN', 'CONTENT_MANAGER')
	async getById(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.categoryService.getById(
			req.storeId,
			categoryId,
			userId,
			lang
		)
	}

	@Auth()
	@Get(':categorySlug')
	async getByIdForFrontend(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Lang() lang: string
	) {
		return this.categoryService.getByIdForFrontend(
			req.storeId,
			categoryId,
			lang
		)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.CATEGORY })
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: CreateCategoryDto,
		@Lang() lang: string
	) {
		return this.categoryService.create(req.storeId, userId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Put(':categorySlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.CATEGORY })
	async update(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Body() dto: UpdateCategoryDto,
		@Lang() lang: string
	) {
		return this.categoryService.update(
			req.storeId,
			categoryId,
			userId,
			dto,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':parentId')
	async reorder(
		@Body() dto: ReorderCategoryDto,
		@Req() req: StoreRequest,
		@Param('parentId') parentId: string,
		@Lang() lang: string
	) {
		return this.categoryService.reorder(req.storeId, parentId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':categorySlug')
	async delete(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Lang() lang: string
	) {
		return this.categoryService.delete(
			req.storeId,
			categoryId,
			userId,
			lang
		)
	}
}
