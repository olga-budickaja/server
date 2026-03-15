import { Controller, Get, Req } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { SlugEntity } from 'src/slug/decorators/slug-entity.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'

import { BreadcrumbService } from './breadcrumb.service'

@Controller(':storeSlug/breadcrumbs')
export class BreadcrumbController {
	constructor(private readonly breadcrumbService: BreadcrumbService) {}

	@Get(':categorySlug')
	async getCategoryBreadcrumbs(
		@Req() req: StoreRequest,
		@SlugEntity({
			entityType: SlugEntityType.CATEGORY,
			param: 'categorySlug'
		})
		categoryId: string,
		@Lang() lang: string
	) {
		return await this.breadcrumbService.getCategoryBreadcrumbs(
			categoryId,
			req.storeId,
			lang
		)
	}
}
