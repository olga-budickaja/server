import type { Category, CategoryTranslation } from 'src/generated/prisma/client'

export type CategoryWithParent = Category & {
	translations: CategoryTranslation[]
	parent?: CategoryWithParent | null
}
