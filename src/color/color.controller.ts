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
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { ColorService } from './color.service'
import { ColorDto } from './dto/color.dto'

@Controller(':storeSlug/colors')
export class ColorController {
	constructor(private readonly colorService: ColorService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get()
	async getByStoreId(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10

		return this.colorService.getByStoreId(
			req.storeId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(
		@Req() @Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Param('id') id: string,
		@Lang() lang: string
	) {
		return this.colorService.getById(req.storeId, userId, id, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: ColorDto,
		@Lang() lang: string
	) {
		return this.colorService.create(req.storeId, userId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Param('id') id: string,
		@Body() dto: ColorDto,
		@Lang() lang: string
	) {
		return this.colorService.update(req.storeId, userId, id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Param('id') id: string,
		@Lang() lang: string
	) {
		return this.colorService.delete(req.storeId, userId, id, lang)
	}
}
