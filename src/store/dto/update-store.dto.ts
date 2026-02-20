import { Type } from 'class-transformer'
import { IsOptional, IsString, ValidateNested } from 'class-validator'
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
	@ValidateNested({ each: true })
	@Type(() => StoreTranslationDto)
	translations?: StoreTranslationDto[]

	@IsOptional()
	@IsString()
	baseCurrencyId?: string
}
