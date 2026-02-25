import { IsEnum } from 'class-validator'
import { EnumLanguage } from 'src/generated/prisma/enums'

export class ChangeLanguageDto {
	@IsEnum(EnumLanguage)
	language!: EnumLanguage
}
