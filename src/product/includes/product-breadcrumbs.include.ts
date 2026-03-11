import { Prisma } from 'src/generated/prisma/client'
import { mapLanguage } from 'src/languages/utils/map-language.util'

export const productBreadcrumbsInclude = (lang: string) =>
	({
		translations: { where: { language: mapLanguage(lang) } },
		category: {
			include: {
				translations: {
					where: { language: mapLanguage(lang) }
				},
				parent: {
					include: {
						translations: {
							where: { language: mapLanguage(lang) }
						}
					}
				}
			}
		}
	}) satisfies Prisma.ProductInclude
