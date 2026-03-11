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
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { CategoryService } from './category.service'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto'
import { ReorderCategoryDto } from './dto/reorder-category.dto'

@Controller('categories')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getAllCategoriesForAdmin(
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return await this.categoryService.getAllCategoriesForAdmin(
			storeId,
			lang
		)
	}

	@Get('all/:storeId')
	async getAllCategoriesForFrontend(
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return await this.categoryService.getAllCategoriesForFrontend(
			storeId,
			lang
		)
	}

	@Get(':storeId/:categoryId')
	async getCategoryWithBreadcrumbs(
		@Param('storeId') storeId: string,
		@Param('categoryId') categoryId: string,
		@Lang() lang: string
	) {
		return await this.categoryService.getCategoryWithBreadcrumbs(
			categoryId,
			storeId,
			lang
		)
	}

	@Auth()
	@Get(':categoryId')
	async getById(
		@Param('categoryId') categoryId: string,
		@Lang() lang: string
	) {
		return this.categoryService.getById(categoryId, lang)
	}

	@Auth()
	@Get(':categoryId')
	async getByIdForFrontend(
		@Param('categoryId') categoryId: string,
		@Lang() lang: string
	) {
		return this.categoryService.getByIdForFrontend(categoryId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	async create(
		@Param('storeId') storeId: string,
		@Body() dto: CreateCategoryDto,
		@Lang() lang: string
	) {
		return this.categoryService.create(storeId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Put(':storeId/:categoryId')
	async update(
		@Param('storeId') storeId: string,
		@Param('categoryId') categoryId: string,
		@Body() dto: UpdateCategoryDto,
		@Lang() lang: string
	) {
		return this.categoryService.update(storeId, categoryId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':storeId/:parentId')
	async reorder(
		@Body() dto: ReorderCategoryDto,
		@Param('storeId') storeId: string,
		@Param('parentId') parentId: string,
		@Lang() lang: string
	) {
		return this.categoryService.reorder(storeId, parentId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':categoryId')
	async delete(
		@Param('categoryId') categoryId: string,
		@Lang() lang: string
	) {
		return this.categoryService.delete(categoryId, lang)
	}
}
