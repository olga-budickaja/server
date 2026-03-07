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
	Query,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto'
import { ReorderProductDto } from './dto/reorder-product.dto'
import { ProductService } from './product.service'

@Controller('products')
export class ProductController {
	constructor(private readonly productService: ProductService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getAllProductsForAdmin(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.productService.getAllProductsForАdmin(
			storeId,
			userId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Get('all/:storeId')
	async getAllProductsForFrontend(
		@Param('storeId') storeId: string,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.productService.getAllProductsForUser(
			storeId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Get(':storeId/:categoryId')
	async getProductWithBreadcrumbs(
		@Param('storeId') storeId: string,
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return await this.productService.getProductWithBreadcrumbs(
			storeId,
			productId,
			lang
		)
	}

	@Auth()
	@Get('by-id/:storeId/:productId')
	async getById(
		@Param('storeId') storeId: string,
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productService.getByIdForAdmin(productId, storeId, lang)
	}

	@Auth()
	@Get('by-id/:storeId/:productId')
	async getByIdForFrontend(
		@Param('storeId') storeId: string,
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productService.getByIdForUser(productId, storeId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	async create(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: CreateProductDto,
		@Lang() lang: string
	) {
		return this.productService.createProduct(storeId, userId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Put(':storeId/:productId')
	async update(
		@Param('storeId') storeId: string,
		@Param('productId') productId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateProductDto,
		@Lang() lang: string
	) {
		return this.productService.updateProduct(
			productId,
			storeId,
			userId,
			dto,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':storeId')
	async reorder(
		@Body() dto: ReorderProductDto,
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return this.productService.reorder(storeId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':storeId/:productId')
	async delete(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productService.delete(storeId, productId, userId, lang)
	}
}
