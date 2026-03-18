import { EnumLanguage } from 'src/generated/prisma/enums'

export type SlugTranslationInput = {
	language: EnumLanguage
	title: string
}

export type SlugRequestBody = {
	storeSlug?: string
	translations?: SlugTranslationInput[]
}
