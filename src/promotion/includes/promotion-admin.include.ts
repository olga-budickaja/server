import { Prisma } from 'src/generated/prisma/client'

export const promotionAdminInclude = {
	translations: true,
	conditions: true,
	actions: true,
	targets: true
} satisfies Prisma.PromotionInclude
