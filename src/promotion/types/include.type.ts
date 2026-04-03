import { Prisma } from 'src/generated/prisma/client'

import { promotionCatalogInclude } from '../includes/promotion-catalog.include'

export type PromotionCatalogPayload = Prisma.PromotionGetPayload<{
	include: ReturnType<typeof promotionCatalogInclude>
}>
