import { CategoryTranslation, Media } from '@prisma/client'

export interface CategoryWithTranslations {
	id: string
	storeId: string | null
	parentId: string | null
	translations: CategoryTranslation[]
	preview?: Media | null
	createdAt?: Date
	updatedAt?: Date
}
