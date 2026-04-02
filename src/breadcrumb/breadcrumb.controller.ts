import { Controller, Get, Req } from '@nestjs/common'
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
			param: 'categorySlug'
		})
		slug: { entityId: string },
		@Lang() lang: string
	) {
		return await this.breadcrumbService.getCategoryBreadcrumbs(
			slug.entityId,
			req.storeId,
			lang
		)
	}
}
