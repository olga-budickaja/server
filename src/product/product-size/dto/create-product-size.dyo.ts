import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class CreateProductSizeDto {
	@IsString({ message: i18nValidationMessage('validation.required') })
	@MaxLength(5, {
		message: i18nValidationMessage('validation.max_length', { max: 5 })
	})
	name: string

	@IsInt()
	@IsOptional()
	@Type(() => Number)
	order?: number
}

export class UpdateProductSizeDto extends CreateProductSizeDto {}
