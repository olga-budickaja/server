import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Put,
	Query,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { ProductGroupDto } from './dto/product-group.dto'
import { ProductGroupService } from './product-group.service'

@Controller('product-groups')
export class ProductGroupController {
	constructor(private readonly productGroupService: ProductGroupService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getByStoreId(
		@Param('storeId') storeId: string,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10

		return this.productGroupService.getByStoreId(
			storeId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-product/:storeId/:productId')
	async getProductId(
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productGroupService.getByProductId(productId, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:storeId/:id')
	async getById(
		@Param('id') id: string,
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return this.productGroupService.getById(id, storeId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('storeId') storeId: string,
		@Body() dto: ProductGroupDto,
		@Lang() lang: string
	) {
		return this.productGroupService.create(storeId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':storeId/:id')
	async update(
		@Param('id') id: string,
		@Param('storeId') storeId: string,
		@Body() dto: ProductGroupDto,
		@Lang() lang: string
	) {
		return this.productGroupService.update(id, storeId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.productGroupService.delete(id, lang)
	}
}
