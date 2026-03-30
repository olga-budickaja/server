import { Injectable } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'

import { SeoDto } from '../dto/seo.dto'
import { SeoService } from '../seo.service'
import { SeoSchemaType } from '../types/seo-schema.enum'

@Injectable()
export class ProductSeoService {
	constructor(private readonly seoService: SeoService) {}

	create(
		storeId: string,
		productId: string,
		userId: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		return this.seoService.create(
			storeId,
			productId,
			SlugEntityType.PRODUCT,
			SeoSchemaType.PRODUCT,
			dto,
			userId,
			lang
		)
	}
}
