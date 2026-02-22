import { CategoryTranslation } from '@prisma/client'

export interface CategoryWithTranslations {
	id: string
	storeId: string | null
	translations: CategoryTranslation[]
	createdAt?: Date
	updatedAt?: Date
}
