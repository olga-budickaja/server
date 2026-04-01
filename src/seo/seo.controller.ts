import {
	Body,
	Controller,
	Get,
	Param,
	Put,
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { SeoDto } from './dto/seo.dto'
import { SeoService } from './seo.service'

@Controller('seo')
export class SeoController {
	constructor(private readonly seoService: SeoService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:id')
	async getById(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@Lang() lang: string
	) {
		return this.seoService.getById(req.storeId, id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':entitySlug')
	async create(
		@Req() req: StoreRequest,
		@Param('entitySlug') entityId: string,
		@CurrentUser('id') userId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.seoService.create(req.storeId, entityId, dto, userId, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@CurrentUser('id') userId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.seoService.update(req.storeId, userId, id, dto, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async delete(
		@Req() req: StoreRequest,
		@Param('id') id: string,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.seoService.delete(req.storeId, userId, id, lang)
	}
}
