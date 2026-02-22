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
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { SeoDto } from '../dto/seo.dto'
import { ProductSeoService } from './product-seo.service'

@Controller('product-seo')
export class ProductSeoController {
	constructor(private readonly productSeoService: ProductSeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':productId')
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':productId')
	async getByProductId(
		@Param('productId') productId: string,
		@Lang() lang: string
	) {
		return this.productSeoService.getByProductId(productId, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.productSeoService.getById(id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':productId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('productId') productId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.productSeoService.create(productId, dto, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.productSeoService.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.productSeoService.delete(id, lang)
	}
}
