import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { EnumLanguage } from 'src/generated/prisma/enums'

export class CategoryTranslationDto {
	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	storeId!: string

	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	title!: string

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

	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	parentId?: string

	@IsInt()
	@IsOptional()
	@Type(() => Number)
	order?: number

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => CategoryTranslationDto)
	translations?: CategoryTranslationDto[]

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	attributeIds?: string[]
}

export class UpdateCategoryDto extends CreateCategoryDto {
	@IsOptional()
	@IsBoolean()
	isRequired?: boolean
}
