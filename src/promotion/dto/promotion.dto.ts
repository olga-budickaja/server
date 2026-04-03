import { PartialType } from '@nestjs/mapped-types'
import { Type } from 'class-transformer/types/decorators/type.decorator'
import {
	IsArray,
	IsBoolean,
	IsDateString,
	IsEnum,
	IsNumber,
	IsOptional,
	IsString,
	ValidateNested
} from 'class-validator'
import {
	ActionType,
	ConditionOperator,
	ConditionType,
	EnumLanguage,
	PromotionTargetRole,
	PromotionTargetType,
	PromotionType
} from 'src/generated/prisma/browser'

export class TranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsOptional()
	@IsString()
	title: string

	@IsOptional()
	@IsString()
	description?: string
}

export class ConditionValueJsonDto {
	@IsOptional()
	@IsString()
	productId?: string

	@IsOptional()
	@IsString()
	variantId?: string

	@IsOptional()
	@IsString()
	categoryId?: string

	@IsOptional()
	@IsNumber()
	qty?: number

	@IsOptional()
	@IsNumber()
	amount?: number

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	ids?: string[]
}
export class ConditionDto {
	@IsEnum(ConditionType)
	type: ConditionType

	@IsEnum(ConditionOperator)
	operator: ConditionOperator = ConditionOperator.EQ

	@IsOptional()
	@ValidateNested()
	@Type(() => ConditionValueJsonDto)
	value?: ConditionValueJsonDto
}

export class TargetDto {
	@IsEnum(PromotionTargetType)
	type: PromotionTargetType

	@IsEnum(PromotionTargetRole)
	role: PromotionTargetRole

	@IsOptional()
	@IsString()
	entityId?: string
}

export class ActionValueJsonDto {
	// Для FIXED_DISCOUNT
	@IsOptional()
	@IsNumber()
	amount?: number

	// Для PERCENT_DISCOUNT
	@IsOptional()
	@IsNumber()
	percent?: number

	// Для BUY_X_GET_Y
	@IsOptional()
	@IsNumber()
	buy?: number

	@IsOptional()
	@IsNumber()
	get?: number

	// Для FREE_SHIPPING можна залишити пустим або додати умови
	// наприклад мінімальна сума
	@IsOptional()
	@IsNumber()
	minCartAmount?: number
}

export class PromotionActionDto {
	@IsEnum(ActionType)
	type: ActionType

	@IsOptional()
	@ValidateNested()
	@Type(() => ActionValueJsonDto)
	value?: ActionValueJsonDto
}

export class PromotionDto {
	@IsEnum(PromotionType)
	type: PromotionType

	@IsOptional()
	@IsNumber()
	priority: number = 0

	@IsOptional()
	@IsBoolean()
	isActive: boolean = true

	@IsOptional()
	@IsBoolean()
	stackable: boolean = true

	@IsDateString()
	startsAt: string

	@IsOptional()
	@IsDateString()
	endsAt?: string

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => TranslationDto)
	translations: TranslationDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ConditionDto)
	conditions: ConditionDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => PromotionActionDto)
	actions: PromotionActionDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => TargetDto)
	targets: TargetDto[]
}

export class UpdatePromotionDto extends PartialType(PromotionDto) {}

// EQ — Equal → дорівнює =
// GT — Greater Than → більше ніж >
// GTE — Greater Than or Equal → більше або дорівнює >=
// LT — Less Than → менше ніж <
// LTE — Less Than or Equal → менше або дорівнює <=
// IN — входить у список значень
