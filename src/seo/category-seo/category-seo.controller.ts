import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Post,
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
			categoryId,
			userId,
			dto,
			lang
		)
	}
}
