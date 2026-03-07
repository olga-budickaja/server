import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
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

import {
	CreateProductSizeDto,
	UpdateProductSizeDto
} from './dto/create-product-size.dyo'
import { ReorderProductSizeDto } from './dto/reorder.dto'
import { ProductSizeService } from './product-size.service'

@Controller('product-sizes')
export class ProductSizeController {
	constructor(private readonly productSizeService: ProductSizeService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getAll(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10

		return this.productSizeService.getAll(
			storeId,
			userId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId/:productId')
	async getByProductId(
		@CurrentUser('id') userId: string,
		@Param('storeId') storeId: string,
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productSizeService.getByProductId(
			storeId,
			userId,
			productId,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.productSizeService.getById(id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: CreateProductSizeDto,
		@Lang() lang: string
	) {
		return this.productSizeService.create(storeId, userId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':storeId/:sizeId')
	async update(
		@Param('storeId') storeId: string,
		@Param('sizeId') sizeId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateProductSizeDto,
		@Lang() lang: string
	) {
		return this.productSizeService.update(
			sizeId,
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
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: ReorderProductSizeDto,
		@Lang() lang: string
	) {
		return this.productSizeService.reorder(storeId, userId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete('storeId/:sizeId')
	async delete(
		@Param('storeId') storeId: string,
		@CurrentUser('id') userId: string,
		@Param('sizeId') sizeId: string,
		@Lang() lang: string
	) {
		return this.productSizeService.delete(storeId, userId, sizeId, lang)
	}
}
