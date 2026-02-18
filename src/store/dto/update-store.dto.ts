import { IsOptional, IsString, MaxLength } from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

import { CreateStoreDto } from './create-store.dto'

export class UpdateStoreDto extends CreateStoreDto {
	@IsOptional()
	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(190, {
		message: i18nValidationMessage('validation.max_length', { max: 190 })
	})
	description?: string
}
