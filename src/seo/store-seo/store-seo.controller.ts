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
import { StoreSeoService } from './store-seo.service'

@Controller('store-seo')
export class StoreSeoController {
	constructor(private readonly storeSeoService: StoreSeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getByStoreId(
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return this.storeSeoService.getByStoreId(storeId, lang)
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
	@Post(':storeId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('storeId') storeId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.storeSeoService.create(storeId, dto, lang)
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
		return this.storeSeoService.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.storeSeoService.delete(id, lang)
	}
}
