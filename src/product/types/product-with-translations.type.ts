import type { Media, ProductTranslation } from 'src/generated/prisma/client'

export interface ProductWithTranslations {
	id: string
	storeId: string | null
	categoryId: string | null
	translations: ProductTranslation[]
	preview?: Media | null
	createdAt?: Date
	updatedAt?: Date
}
