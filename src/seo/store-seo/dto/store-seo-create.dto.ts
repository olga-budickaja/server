import { IsJSON, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class StoreSeoDto {
	@IsOptional()
	@IsString()
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	metaTitle?: string

	@IsOptional()
	@IsString()
	@MaxLength(160, {
		message: i18nValidationMessage('validation.max_length', { max: 160 })
	})
	metaDescription?: string

	@IsOptional()
	@IsString()
	@MaxLength(500, {
		message: i18nValidationMessage('validation.max_length', { max: 500 })
	})
	keywords?: string

	@IsOptional()
	@IsString()
	@MaxLength(90, {
		message: i18nValidationMessage('validation.max_length', { max: 90 })
	})
	ogTitle?: string

	@IsOptional()
	@IsString()
	@MaxLength(300, {
		message: i18nValidationMessage('validation.max_length', { max: 300 })
	})
	ogDescription?: string

	@IsOptional()
	@IsUrl()
	ogImage?: string

	@IsOptional()
	@IsUrl()
	canonical?: string

	@IsOptional()
	@IsString()
	@MaxLength(100, {
		message: i18nValidationMessage('validation.max_length', { max: 100 })
	})
	robots?: string

	@IsOptional()
	@IsJSON()
	jsonLd?: object
}
