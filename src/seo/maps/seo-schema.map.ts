import { SlugEntityType } from 'src/generated/prisma/enums'

import { SeoSchemaType } from '../types/seo-schema.enum'

export const SEO_SCHEMA_MAP: Record<SlugEntityType, SeoSchemaType> = {
	[SlugEntityType.STORE]: SeoSchemaType.STORE,
	[SlugEntityType.PRODUCT]: SeoSchemaType.PRODUCT,
	[SlugEntityType.CATEGORY]: SeoSchemaType.COLLECTION_PAGE,
	[SlugEntityType.BRAND]: SeoSchemaType.COLLECTION_PAGE,
	[SlugEntityType.PROMOTION]: SeoSchemaType.COLLECTION_PAGE,
	[SlugEntityType.PAGE]: SeoSchemaType.WEB_PAGE,
	[SlugEntityType.BLOG_POST]: SeoSchemaType.ARTICLE,
	[SlugEntityType.ATTRIBUTE]: SeoSchemaType.COLLECTION_PAGE,
	[SlugEntityType.SEARCH]: SeoSchemaType.SEARCH_RESULTS
}
