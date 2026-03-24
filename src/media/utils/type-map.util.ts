import { ObjectType, SlugEntityType } from 'src/generated/prisma/enums'

const objectTypeToSlugEntityTypeMap: Partial<
	Record<ObjectType, SlugEntityType>
> = {
	[ObjectType.STORE]: SlugEntityType.STORE,
	[ObjectType.PRODUCT]: SlugEntityType.PRODUCT,
	[ObjectType.CATEGORY]: SlugEntityType.CATEGORY,
	[ObjectType.PROMOTION]: SlugEntityType.PROMOTION
}

export function mapToSlugEntityType(
	objectType?: ObjectType
): SlugEntityType | undefined {
	if (!objectType) return undefined

	return objectTypeToSlugEntityTypeMap[objectType]
}
