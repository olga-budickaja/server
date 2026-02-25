import { EnumLanguage } from 'src/generated/prisma/enums'

export const languageMap: Record<string, EnumLanguage> = {
	en: EnumLanguage.EN,
	uk: EnumLanguage.UA,
	pl: EnumLanguage.PL,
	de: EnumLanguage.DE,
	fr: EnumLanguage.FR
}

export const prismaToI18nMap: Record<EnumLanguage, string> = {
	EN: 'en',
	UA: 'uk',
	DE: 'de',
	PL: 'pl',
	FR: 'fr'
}

export enum ResourceType {
	USER = 'user',
	STORE = 'store',
	ORDER = 'order'
}
