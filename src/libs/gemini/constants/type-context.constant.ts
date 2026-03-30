import { SeoSchemaType } from 'src/seo/types/seo-schema.enum'

export const typeContext: Record<SeoSchemaType, string> = {
	[SeoSchemaType.PRODUCT]: 'e-commerce product',
	[SeoSchemaType.COLLECTION_PAGE]: 'product category listing',
	[SeoSchemaType.ITEM_LIST]: 'product listing',
	[SeoSchemaType.BRAND]: 'brand page',
	[SeoSchemaType.STORE]: 'online store homepage',
	[SeoSchemaType.WEB_PAGE]: 'website page',
	[SeoSchemaType.ARTICLE]: 'article',
	[SeoSchemaType.BLOG_POSTING]: 'blog post',
	[SeoSchemaType.FAQ_PAGE]: 'FAQ page',
	[SeoSchemaType.CONTACT_PAGE]: 'contact page',
	[SeoSchemaType.ABOUT_PAGE]: 'about us page',
	[SeoSchemaType.SEARCH_RESULTS]: 'search results page'
}
