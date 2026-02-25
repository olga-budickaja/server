import { ArrayNotEmpty, IsArray, IsString } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class RemoveStoreStaffDto {
	@IsArray({ message: i18nValidationMessage('validation.array') })
	@ArrayNotEmpty({ message: i18nValidationMessage('validation.required') })
	@IsString({
		each: true,
		message: i18nValidationMessage('validation.string')
	})
	userIds!: string[]
}
