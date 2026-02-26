import {
	IsNotEmpty,
	IsString,
	IsUUID,
	MinLength,
	Validate
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { IsPasswordMatchingConstraint } from 'src/auth/decorators/is-password-matching-constraint.decorator'

export class NewPasswordDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@IsNotEmpty({ message: i18nValidationMessage('validation.required') })
	@MinLength(6, {
		message: i18nValidationMessage('validation.min_length', { min: 6 })
	})
	password: string

	@IsString({ message: i18nValidationMessage('validation.string') })
	@IsNotEmpty({ message: i18nValidationMessage('validation.required') })
	@MinLength(6, {
		message: i18nValidationMessage('validation.min_length', { min: 6 })
	})
	@Validate(IsPasswordMatchingConstraint)
	passwordRepeat: string

	@IsUUID('4')
	@IsNotEmpty()
	token: string
}
