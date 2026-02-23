import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, ValidateNested } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

import { CategoryTranslationDto } from './create-category.dto'

export class UpdateCategoryDto {
	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	slug?: string

	@IsInt()
	@IsOptional()
	@Type(() => Number)
	order?: number

	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	parentId?: string

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => CategoryTranslationDto)
	translations?: CategoryTranslationDto[]
}
