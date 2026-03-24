import type { Media } from 'src/generated/prisma/client'

export type CategoryCatalogResponse = {
	id: string
	storeId: string | null
	parentId: string | null
	createdAt: Date
	updatedAt: Date
	preview?: Media
	translations: {
		title: string
		description: string | null
	}[]
}
