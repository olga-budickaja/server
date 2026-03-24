import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Patch,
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

import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto'
import { ReorderProductDto } from './dto/reorder-product.dto'
import { ProductService } from './product.service'

@Controller(':storeSlug/products')
export class ProductController {
	constructor(private readonly productService: ProductService) {}

	@Get()
	async getAllProducts(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.productService.getAllProducts(
			req.storeId,
			lang,
			searchTerm,
			pageNumber,
			limitNumber
		)
	}

	@Get('most-popular')
	async getMostPopular(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.productService.getMostPopular(
			req.storeId,
			lang,
			searchTerm,
			pageNumber,
			limitNumber
		)
	}

	@Get(':categorySlug/:productSlug/similar')
	async getSimular(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@Lang() lang: string
	) {
		return await this.productService.getSimilar(
			req.storeId,
			categoryId,
			productId,
			lang
		)
	}

	@Get(':categorySlug')
	async getByCategory(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.productService.getByCategoryId(
			req.storeId,
			categoryId,
			lang,
			searchTerm,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:productSlug')
	async getById(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.productService.getByIdForAdmin(
			productId,
			req.storeId,
			userId,
			lang
		)
	}

	@Get('page/:productSlug')
	async getByIdForFrontend(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@Lang() lang: string
	) {
		return this.productService.getProductPageForUser(
			req.storeId,
			productId,
			lang
		)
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
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PRODUCT })
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: CreateProductDto,
		@Lang() lang: string
	) {
		return this.productService.createProduct(req.storeId, userId, dto, lang)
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
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post('dublicate/:productSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PRODUCT })
	async duplicate(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@Lang() lang: string
	) {
		return this.productService.duplicateProduct(
			req.storeId,
			userId,
			productId,
			lang
		)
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
	@Put(':productSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PRODUCT })
	async update(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateProductDto,
		@Lang() lang: string
	) {
		return this.productService.updateProduct(
			productId,
			req.storeId,
			userId,
			dto,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch()
	async reorder(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: ReorderProductDto,
		@Lang() lang: string
	) {
		return this.productService.reorder(req.storeId, userId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':productSlug')
	async delete(
		@CurrentUser('id') userId: string,
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.PRODUCT,
			param: 'productSlug'
		})
		productId: string,
		@Lang() lang: string
	) {
		return this.productService.delete(req.storeId, productId, userId, lang)
	}
}
