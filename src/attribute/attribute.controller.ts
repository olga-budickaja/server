import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Patch,
	Post,
	Put,
	Req,
	UseInterceptors,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CreateSlugs } from 'src/slug/decorators/create-slug.decorator'
import { SlugEntity } from 'src/slug/decorators/slug-entity.decorator'
import { SlugInterceptor } from 'src/slug/interceptors/slug.interceptor'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { AttributeService } from './attribute.service'
import {
	CreateAttributeDto,
	UpdateAttributeDto
} from './dto/create-attribute.dto'
import { DeleteValuesDto } from './dto/delete-values.dto'
import { ReorderAttributeDto } from './dto/reorder-attribute.dto'

@Controller(':storeSlug/attributes')
export class AttributeController {
	constructor(private readonly attributeService: AttributeService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('all')
	async getAllAttributesForAdmin(
		@Req() req: StoreRequest,
		@Lang() lang: string
	) {
		return await this.attributeService.getAllAttributesForAdmin(
			req.storeId,
			lang
		)
	}

	@Get()
	async getAllAttributesForFrontend(
		@Req() req: StoreRequest,
		@Lang() lang: string
	) {
		return await this.attributeService.getAllAttributesForFrontend(
			req.storeId,
			lang
		)
	}

	@Auth()
	@Get('by-id/:attributeSlug')
	@Roles('ADMIN', 'CONTENT_MANAGER')
	async getById(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.ATTRIBUTE,
			param: 'attributeSlug'
		})
		attributeId: string,
		@Lang() lang: string
	) {
		return this.attributeService.getById(attributeId, req.storeId, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.ATTRIBUTE })
	async create(
		@Req() req: StoreRequest,
		@Body() dto: CreateAttributeDto,
		@Lang() lang: string
	) {
		return this.attributeService.create(req.storeId, dto, lang)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@HttpCode(201)
	@Auth()
	@Put(':attributeSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: 'ATTRIBUTE' })
	async update(
		@SlugEntity({
			entityType: SlugEntityType.ATTRIBUTE,
			param: 'attributeSlug'
		})
		attributeId: string,
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateAttributeDto,
		@Lang() lang: string
	) {
		return this.attributeService.updateAttribute(
			attributeId,
			req.storeId,
			userId,
			dto,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch()
	async reorder(
		@Body() dto: ReorderAttributeDto,
		@Req() req: StoreRequest,
		@Lang() lang: string
	) {
		return this.attributeService.reorder(req.storeId, dto, lang)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':attributeSlug')
	async delete(
		@SlugEntity({
			entityType: SlugEntityType.ATTRIBUTE,
			param: 'attributeSlug'
		})
		attributeId: string,
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.attributeService.delete(
			req.storeId,
			userId,
			attributeId,
			lang
		)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':attributeSlug/delete-values')
	async deleteValues(
		@SlugEntity({
			entityType: SlugEntityType.ATTRIBUTE,
			param: 'attributeSlug'
		})
		attributeId: string,
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: DeleteValuesDto,
		@Lang() lang: string
	) {
		return this.attributeService.deleteValues(
			req.storeId,
			userId,
			attributeId,
			dto,
			lang
		)
	}
}
