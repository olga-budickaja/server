import { type Media, Prisma } from 'src/generated/prisma/client'

import { categoryCatalogInclude } from '../includes/category-catalog.include'

export type CategoryCatalogPayload = Prisma.CategoryGetPayload<{
	include: typeof categoryCatalogInclude
}>

export type CategoryCatalogWithMedia = CategoryCatalogPayload & {
	preview?: Media
}
