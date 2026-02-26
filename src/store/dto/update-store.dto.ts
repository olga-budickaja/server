import { Type } from 'class-transformer'
import {
	IsEmail,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

import { StoreTranslationDto } from './create-store.dto'

export class UpdateStoreDto {
	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	ownerId?: string

	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	slug?: string

	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	name?: string

	@IsOptional()
	@IsEmail()
	supportEmail?: string

	@IsOptional()
	@IsEmail()
	contactEmail?: string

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

	@IsOptional()
	@IsString()
	baseCurrencyId?: string
}
