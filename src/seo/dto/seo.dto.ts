import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsIn,
	IsNumber,
	IsOptional,
	IsString,
	IsUrl,
	Max,
	MaxLength,
	Min,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { EnumLanguage, SlugEntityType } from 'src/generated/prisma/enums'

export class TranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsOptional()
	@IsString()
	title?: string

	@IsOptional()
	@IsString()
	name?: string

	@IsOptional()
	@IsString()
	description?: string
}

export class JsonLdDto {
	@IsString()
	'@context': string

	@IsString()
	'@type': string

	@IsString()
	name!: string

	@IsOptional()
	@IsUrl()
	url?: string

	@IsOptional()
	@IsUrl()
	logo?: string

	@IsOptional()
	@IsString()
	description?: string
}

export class SeoDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage = EnumLanguage.EN

	@IsEnum(SlugEntityType)
	entityType: SlugEntityType = SlugEntityType.PAGE

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => TranslationDto)
	translations?: TranslationDto[]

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
	jsonLd?: JsonLdDto

	@IsOptional()
	@IsNumber()
	@Min(0)
	@Max(1)
	sitemapPriority?: number

	@IsOptional()
	@IsString()
	@IsIn(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])
	sitemapChangefreq?: string

	@IsOptional()
	@IsBoolean()
	noindex?: boolean
}
