import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	MaxLength,
	Min,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { AttributeType, EnumLanguage } from 'src/generated/prisma/enums'

export class AttributeTranslationDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	name: string

	@IsEnum(EnumLanguage)
	language: EnumLanguage = EnumLanguage.EN
}

export class AttributeValueTranslationDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	label: string

	@IsEnum(EnumLanguage)
	language: EnumLanguage = EnumLanguage.EN
}

export class CreateAttributeValueDto {
	@IsString()
	@MaxLength(100, {
		message: i18nValidationMessage('validation.max_length', { max: 100 })
	})
	value: string

	@IsOptional()
	@IsInt()
	@Min(0)
	order?: number

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => AttributeValueTranslationDto)
	translations?: AttributeValueTranslationDto[]
}

export class CreateAttributeDto {
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => AttributeTranslationDto)
	translations?: AttributeTranslationDto[]

	@IsEnum(AttributeType)
	type: AttributeType

	@IsOptional()
	@IsBoolean()
	isFilterable?: boolean

	@IsOptional()
	@IsBoolean()
	isRequired?: boolean

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => CreateAttributeValueDto)
	values?: CreateAttributeValueDto[]
}

export class UpdateAttributeDto extends CreateAttributeDto {}
