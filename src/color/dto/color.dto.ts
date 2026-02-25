import { IsString, MaxLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class ColorDto {
	@IsString({ message: i18nValidationMessage('validation.required') })
	@MaxLength(12, {
		message: i18nValidationMessage('validation.max_length', { max: 12 })
	})
	name!: string

	@IsString({ message: i18nValidationMessage('validation.required') })
	@MaxLength(7, {
		message: i18nValidationMessage('validation.max_length', { max: 7 })
	})
	value!: string
}
