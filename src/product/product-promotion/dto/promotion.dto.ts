import { PartialType } from '@nestjs/mapped-types'
import { JsonArray } from '@prisma/client/runtime/client'
import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
	IsDateString,
	IsEnum,
	IsInt,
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
} from 'src/generated/prisma/enums'

export class PromotionTranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsString()
	title: string

	@IsOptional()
	@IsString()
	description?: string
}

export class PromotionConditionDto {
	@IsEnum(ConditionType)
	type: ConditionType

	@IsEnum(ConditionOperator)
	operator: ConditionOperator

	value: JsonArray
}

export class PromotionActionDto {
	@IsEnum(ActionType)
	type: ActionType

	@IsOptional()
	value?: number
}

export class PromotionTargetDto {
	@IsEnum(PromotionTargetType)
	type: PromotionTargetType

	@IsEnum(PromotionTargetRole)
	role: PromotionTargetRole

	@IsString()
	entityId: string
}

export class CreatePromotionDto {
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => PromotionTranslationDto)
	translations?: PromotionTranslationDto[]

	@IsEnum(PromotionType)
	type: PromotionType

	@IsOptional()
	@IsInt()
	priority?: number

	@IsOptional()
	@IsBoolean()
	isActive?: boolean

	@IsOptional()
	@IsBoolean()
	stackable?: boolean

	@IsDateString()
	startsAt: string

	@IsOptional()
	@IsDateString()
	endsAt?: string

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => PromotionConditionDto)
	conditions: PromotionConditionDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => PromotionActionDto)
	actions: PromotionActionDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => PromotionTargetDto)
	targets: PromotionTargetDto[]
}

export class UpdatePromotionDto extends PartialType(CreatePromotionDto) {}
