import { PartialType } from '@nestjs/mapped-types'
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateExchangeRateDto {
	@IsNotEmpty()
	baseCurrencyId!: string

	@IsNotEmpty()
	targetCurrencyId!: string

	@IsNumber()
	rate!: number

	@IsOptional()
	@IsString()
	source?: string
}

export class UpdateExchangeRateDto extends PartialType(CreateExchangeRateDto) {}
