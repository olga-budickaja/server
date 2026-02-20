import { EnumLanguage } from '@prisma/client'
import { Type } from 'class-transformer'
import {
	IsEnum,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class StoreTranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage = EnumLanguage.EN

	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	title: string

	@IsOptional()
	@MaxLength(160, {
		message: i18nValidationMessage('validation.max_length', { max: 160 })
	})
	description?: string
}

export class CreateStoreDto {
	@IsString()
	baseCurrencyId: string

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => StoreTranslationDto)
	translations?: StoreTranslationDto[]
}
