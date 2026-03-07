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

import { ColorService } from './color.service'
import { ColorDto } from './dto/color.dto'

@Controller('colors')
export class ColorController {
	constructor(private readonly colorService: ColorService) {}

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

		return this.colorService.getByStoreId(
			storeId,
			lang,
			pageNumber,
			limitNumber
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.colorService.getById(id, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Param('storeId') storeId: string,
		@Body() dto: ColorDto,
		@Lang() lang: string
	) {
		return this.colorService.create(storeId, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() dto: ColorDto,
		@Lang() lang: string
	) {
		return this.colorService.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.colorService.delete(id, lang)
	}
}
