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
import { CategorySeoService } from './category-seo.service'

@Controller('category-seo')
export class CategorySeoController {
	constructor(private readonly categorySeoService: CategorySeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('categoryId')
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':categoryId')
	async getByCategoryId(
		@Param('categoryId') categoryId: string,
		@Lang() lang: string
	) {
		return this.categorySeoService.getByCategoryId(categoryId, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.categorySeoService.getById(id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':productId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('categoryId') categoryId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.categorySeoService.create(categoryId, dto, lang)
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
		return this.categorySeoService.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.categorySeoService.delete(id, lang)
	}
}
