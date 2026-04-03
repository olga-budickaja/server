import { Prisma } from 'src/generated/prisma/client'
import { mapLanguage } from 'src/languages/utils/map-language.util'

export const promotionUserInclude = (lang: string) =>
	({
		translations: {
			where: {
				language: mapLanguage(lang)
			}
		},
		conditions: true,
		actions: true,
		targets: true
	}) satisfies Prisma.PromotionInclude
