import { IsEmail, IsNotEmpty, IsString } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class ResetPasswordDto {
	@IsString({ message: i18nValidationMessage('validation.string') })
	@IsNotEmpty({ message: i18nValidationMessage('validation.required') })
	@IsEmail({}, { message: i18nValidationMessage('validation.email') })
	email: string
}
