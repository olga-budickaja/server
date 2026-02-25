import { PartialType } from '@nestjs/mapped-types'
import 'class-validator'
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'
import { EnumCurrencyCode } from 'src/generated/prisma/enums'

export class CreateCurrencyDto {
	@IsEnum(EnumCurrencyCode, {
		message: i18nValidationMessage('validation.invalid_enum')
	})
	code!: EnumCurrencyCode

	@IsString()
	@IsNotEmpty()
	@MaxLength(5, {
		message: i18nValidationMessage('validation.max_length', { max: 5 })
	})
	symbol!: string

	@IsBoolean()
	@IsOptional()
	isBase?: boolean
}

export class UpdateCurrencyDto extends PartialType(CreateCurrencyDto) {}
