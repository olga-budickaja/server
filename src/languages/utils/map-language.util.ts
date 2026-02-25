import { BadRequestException } from '@nestjs/common'
import { EnumLanguage } from 'src/generated/prisma/enums'

import { languageMap, prismaToI18nMap } from '../types/language.type'

export function mapLanguage(value: string): EnumLanguage {
	const normalized = value.toLowerCase()

	const lang = languageMap[normalized]

	if (!lang) {
		throw new BadRequestException('Unsupported language')
	}

	return lang
}

export function toI18n(lang: EnumLanguage): string {
	return prismaToI18nMap[lang] ?? 'en'
}
