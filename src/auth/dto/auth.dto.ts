import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class AuthDto {
	@IsOptional()
	@IsString()
	name: string

	@IsString({ message: i18nValidationMessage('validation.string') })
	@IsEmail({}, { message: i18nValidationMessage('validation.email') })
	email: string

	@MinLength(6, {
		message: i18nValidationMessage('validation.min_length', { min: 6 })
	})
	@IsString({ message: i18nValidationMessage('validation.string') })
	password: string
}

export class RegisterUserDTO extends AuthDto {
	@IsOptional()
	@IsString()
	storeId?: string
}
