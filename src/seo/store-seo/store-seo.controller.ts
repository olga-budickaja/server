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
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'

import { SeoDto } from '../dto/seo.dto'
import { StoreSeoService } from './store-seo.service'

@Controller(':storeSlug/store-seo')
export class StoreSeoController {
	constructor(private readonly storeSeoService: StoreSeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get()
	async getByStoreId(@Req() req: StoreRequest, @Lang() lang: string) {
		return this.storeSeoService.getByStoreId(req.storeId, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.storeSeoService.getById(id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Req() req: StoreRequest,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.storeSeoService.create(req.storeId, dto, lang)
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
		return this.storeSeoService.update(req.storeId, id, dto, lang)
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
		return this.storeSeoService.delete(req.storeId, id, lang)
	}
}
