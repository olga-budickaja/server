import { IsString, MaxLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class CreateStoreDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	title: string
}
