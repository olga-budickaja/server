import { EnumLanguage } from '@prisma/client'
import { IsEnum } from 'class-validator'

export class ChangeLanguageDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage
}
