import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Post,
	Put,
	Query,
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

import { PromotionDto, UpdatePromotionDto } from './dto/promotion.dto'
import { PromotionService } from './promotion.service'

@Controller(':storeSlug/promotions')
export class PromotionController {
	constructor(private readonly promotionService: PromotionService) {}

	@Get()
	async findAll(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.promotionService.findAll(
			req.storeId,
			lang,
			searchTerm,
			pageNumber,
			limitNumber
		)
	}

	@Get('active')
	async findActive(
		@Req() req: StoreRequest,
		@Lang() lang: string,
		@Query('page') page: string,
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit: string
	) {
		const pageNumber = parseInt(page) || 1
		const limitNumber = parseInt(limit) || 10
		return await this.promotionService.findActive(
			req.storeId,
			lang,
			searchTerm,
			pageNumber,
			limitNumber
		)
	}

	@Get(':entitySlug')
	async findByEntityId(
		@Req() req: StoreRequest,
		@SlugEntity({
			param: 'entitySlug'
		})
		slug: { entityId: string },
		@Lang() lang: string
	) {
		return await this.promotionService.findByEntityId(
			req.storeId,
			slug.entityId,
			slug.entityId,
			lang
		)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get('by-id/:promotionSlug')
	async getById(
		@Req() req: StoreRequest,
		@SlugEntity({
			param: 'promotionSlug'
		})
		slug: { entityId: string },
		@CurrentUser('id') userId: string,
		@Lang() lang: string
	) {
		return this.promotionService.getByIdForAdmin(
			slug.entityId,
			req.storeId,
			userId,
			lang
		)
	}

	@Get('page/:promotionSlug')
	async getByIdForFrontend(
		@Req() req: StoreRequest,
		@SlugEntity({
			param: 'promotionSlug'
		})
		slug: { entityId: string },
		@Lang()
		lang: string
	) {
		return this.promotionService.getByIdForUser(
			slug.entityId,
			req.storeId,
			lang
		)
	}

	@UsePipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				const formatted = errors.map(err => ({
					property: err.property,
					constraints: err.constraints,
					children: err.children
				}))
				return new BadRequestException({
					message: 'Validation failed',
					errors: formatted
				})
			}
		})
	)
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PROMOTION })
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: PromotionDto,
		@Lang() lang: string
	) {
		return this.promotionService.create(req.storeId, userId, dto, lang)
	}

	@UsePipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				const formatted = errors.map(err => ({
					property: err.property,
					constraints: err.constraints,
					children: err.children
				}))
				return new BadRequestException({
					message: 'Validation failed',
					errors: formatted
				})
			}
		})
	)
	@HttpCode(201)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post('dublicate/:promotionSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PROMOTION })
	async duplicate(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@SlugEntity({
			param: 'promotionSlug'
		})
		slug: { entityId: string },
		@Lang() lang: string
	) {
		return this.promotionService.duplicate(
			req.storeId,
			userId,
			slug.entityId,
			lang
		)
	}

	@UsePipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: errors => {
				const formatted = errors.map(err => ({
					property: err.property,
					constraints: err.constraints,
					children: err.children
				}))
				return new BadRequestException({
					message: 'Validation failed',
					errors: formatted
				})
			}
		})
	)
	@HttpCode(201)
	@Auth()
	@Put(':promotionSlug')
	@UseInterceptors(SlugInterceptor)
	@CreateSlugs({ entityType: SlugEntityType.PROMOTION })
	async update(
		@Req() req: StoreRequest,
		@SlugEntity({
			param: 'promotionSlug'
		})
		slug: { entityId: string },
		@CurrentUser('id') userId: string,
		@Body() dto: UpdatePromotionDto,
		@Lang() lang: string
	) {
		return this.promotionService.update(
			req.storeId,
			userId,
			slug.entityId,
			dto,
			lang
		)
	}

	@HttpCode(204)
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':promotionSlug')
	async delete(
		@CurrentUser('id') userId: string,
		@Req() req: StoreRequest,
		@SlugEntity({
			param: 'promotionSlug'
		})
		slug: { entityId: string },
		@Lang() lang: string
	) {
		return this.promotionService.delete(
			req.storeId,
			slug.entityId,
			userId,
			lang
		)
	}
}
