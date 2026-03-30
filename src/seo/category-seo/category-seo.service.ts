import { Injectable } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'

import { SeoDto } from '../dto/seo.dto'
import { SeoService } from '../seo.service'
import { SeoSchemaType } from '../types/seo-schema.enum'

@Injectable()
export class CategorySeoService {
	constructor(private readonly seoService: SeoService) {}

	create(
		storeId: string,
		categoryId: string,
		userId: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		return this.seoService.create(
			storeId,
			categoryId,
			SlugEntityType.CATEGORY,
			SeoSchemaType.COLLECTION_PAGE,
			dto,
			userId,
			lang
		)
	}
}
