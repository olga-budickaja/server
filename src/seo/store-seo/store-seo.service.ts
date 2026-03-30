import { Injectable } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'

import { SeoDto } from '../dto/seo.dto'
import { SeoService } from '../seo.service'
import { SeoSchemaType } from '../types/seo-schema.enum'

@Injectable()
export class StoreSeoService {
	constructor(private readonly seoService: SeoService) {}

	create(storeId: string, userId: string, dto: SeoDto, lang: string = 'en') {
		return this.seoService.create(
			storeId,
			storeId,
			SlugEntityType.STORE,
			SeoSchemaType.STORE,
			dto,
			userId,
			lang
		)
	}
}
