import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
	IsDate,
	IsEnum,
	IsNumber,
	IsOptional,
	IsString,
	ValidateNested
} from 'class-validator'
import { EnumLanguage, PriceType } from 'src/generated/prisma/enums'

export class ProductTranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsString()
	title: string

	@IsOptional()
	@IsString()
	description?: string
}

export class ProductPriceDto {
	@IsString()
	currencyId: string

	@IsEnum(PriceType)
	type: PriceType

	@IsNumber()
	amount: number
}

export class ProductVariantDto {
	@IsOptional()
	@IsNumber()
	stock?: number

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductAttributeDto)
	attributes?: ProductAttributeDto[]
}

export class ProductPromotionItemDto {
	@IsString()
	promotionId: string

	@IsOptional()
	@IsString()
	variantId?: string

	@IsOptional()
	@IsNumber()
	minQuantity?: number

	@IsOptional()
	@IsDate()
	validFrom?: Date

	@IsOptional()
	@IsDate()
	validTo?: Date
}

export class ProductAttributeDto {
	@IsString()
	attributeId: string

	@IsOptional()
	@IsString()
	attributeValueId?: string

	@IsOptional()
	@IsString()
	valueText?: string

	@IsOptional()
	@IsNumber()
	valueNumber?: number

	@IsOptional()
	@IsBoolean()
	valueBoolean?: boolean
}

export class CreateProductDto {
	@IsOptional()
	@IsString()
	categoryId?: string

	@IsOptional()
	@IsString()
	userId?: string

	@IsOptional()
	@IsString()
	groupId?: string

	@IsOptional()
	@IsNumber()
	order?: number

	@IsOptional()
	@IsBoolean()
	isActive?: boolean

	@IsOptional()
	@IsBoolean()
	isFeatured?: boolean

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductTranslationDto)
	translations?: ProductTranslationDto[]

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductPriceDto)
	prices?: ProductPriceDto[]

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductVariantDto)
	variants?: ProductVariantDto[]

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	relatedProductIds?: string[]

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductPromotionItemDto)
	promotionItems?: ProductPromotionItemDto[]

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductAttributeDto)
	attributes?: ProductAttributeDto[]
}

export class UpdateProductDto extends CreateProductDto {}
