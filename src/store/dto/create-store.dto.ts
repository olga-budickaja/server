import { Type } from 'class-transformer'
import {
	IsEmail,
	IsEnum,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { EnumLanguage } from 'src/generated/prisma/enums'

export class StoreTranslationDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(90, {
		message: i18nValidationMessage('validation.max_length', { max: 90 })
	})
	title: string

	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsOptional()
	@MaxLength(160, {
		message: i18nValidationMessage('validation.max_length', { max: 160 })
	})
	description?: string
}

export class CreateStoreDto {
	@IsString()
	baseCurrencyId: string

	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	name: string

	@IsEmail()
	supportEmail: string

	@IsEmail()
	contactEmail: string

	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(120, {
		message: i18nValidationMessage('validation.max_length', { max: 120 })
	})
	address?: string

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => StoreTranslationDto)
	translations?: StoreTranslationDto[]
}
