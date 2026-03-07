import { EnumLanguage } from 'src/generated/prisma/enums'

export type AttributeValueWithTranslations = {
	id: string
	value: string
	order?: number
	translations: {
		id: string
		label: string
		language: EnumLanguage
	}[]
}

export type CreateAttributeValueDtoWithTranslations = {
	value: string
	order?: number
	translations?: {
		label: string
		language: EnumLanguage
	}[]
}
