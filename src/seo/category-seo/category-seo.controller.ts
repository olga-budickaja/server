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
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { SlugEntity } from 'src/slug/decorators/slug-entity.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { SeoDto } from '../dto/seo.dto'
import { CategorySeoService } from './category-seo.service'

@Controller(':storeSlug/category-seo')
export class CategorySeoController {
	constructor(private readonly categorySeoService: CategorySeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('categoryId')
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':categorySlug')
	async getByCategoryId(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Lang() lang: string
	) {
		return this.categorySeoService.getByCategoryId(
			req.storeId,
			categoryId,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:id')
	async getById(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@Lang() lang: string
	) {
		return this.categorySeoService.getById(req.storeId, id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':categorySlug')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.categorySeoService.create(
			req.storeId,
			userId,
			categoryId,
			dto,
			lang
		)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.categorySeoService.update(req.storeId, id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@Lang() lang: string
	) {
		return this.categorySeoService.delete(req.storeId, id, lang)
	}
}
