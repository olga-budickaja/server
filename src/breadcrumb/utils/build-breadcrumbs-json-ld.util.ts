import { BreadcrumbItem } from 'src/types/breadcrumb.type'

export function buildBreadcrumbJsonLd(
	breadcrumbs: BreadcrumbItem[],
	domain: string
) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: breadcrumbs.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.title,
			item: `${domain}/${item.slug}`
		}))
	}
}
