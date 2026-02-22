import { EnumLanguage } from '@prisma/client'
import { Type } from 'class-transformer'
import {
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class CategoryTranslationDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	title: string

	@IsEnum(EnumLanguage)
	language: EnumLanguage = EnumLanguage.EN

	@IsOptional()
	@MaxLength(160, {
		message: i18nValidationMessage('validation.max_length', { max: 160 })
	})
	description?: string
}

export class CreateCategoryDto {
	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	storeId?: string

	@IsInt()
	@IsOptional()
	@Type(() => Number)
	order?: number

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => CategoryTranslationDto)
	translations?: CategoryTranslationDto[]
}
