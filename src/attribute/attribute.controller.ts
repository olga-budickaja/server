import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
	Put,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { AttributeService } from './attribute.service'
import {
	CreateAttributeDto,
	UpdateAttributeDto
} from './dto/create-attribute.dto'
import { ReorderAttributeDto } from './dto/reorder-attribute.dto'

@Controller('attributes')
export class AttributeController {
	constructor(private readonly attributeService: AttributeService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get(':storeId')
	async getAllAttributesForAdmin(
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return await this.attributeService.getAllAttributesForAdmin(
			storeId,
			lang
		)
	}

	@Get('all/:storeId')
	async getAllAttributesForFrontend(
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return await this.attributeService.getAllAttributesForFrontend(
			storeId,
			lang
		)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post(':storeId')
	async create(
		@Param('storeId') storeId: string,
		@Body() dto: CreateAttributeDto,
		@Lang() lang: string
	) {
		return this.attributeService.create(storeId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Put(':storeid/:attributeId')
	async update(
		@Param('attributeId') attributeId: string,
		@Param('storeId') storeId: string,
		@Body() dto: UpdateAttributeDto,
		@Lang() lang: string
	) {
		return this.attributeService.updateAttribute(
			attributeId,
			storeId,
			dto,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':storeId')
	async reorder(
		@Body() dto: ReorderAttributeDto,
		@Param('storeId') storeId: string,
		@Lang() lang: string
	) {
		return this.attributeService.reorder(storeId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	async delete(@Param('id') id: string) {
		return this.attributeService.delete(id)
	}
}
