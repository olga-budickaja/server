import { CategoryWithParent } from 'src/category/types/category-with-parent.tipe'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { BreadcrumbItem } from 'src/types/breadcrumb.type'

export function buildBreadcrumbs(
	category: CategoryWithParent | null,
	lang: string
): BreadcrumbItem[] {
	if (!category) return []
	const translation = category.translations.find(
		t => t.language === mapLanguage(lang)
	)
	const parentTrail = buildBreadcrumbs(category.parent ?? null, lang)
	return [
		...parentTrail,
		{
			id: category.id,
			title: translation?.title ?? '',
			slug: translation?.slug ?? ''
		}
	]
}
