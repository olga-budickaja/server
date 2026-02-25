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

class ProductTranslationDto {
	@IsEnum(EnumLanguage)
	language!: EnumLanguage

	@IsString()
	title!: string

	@IsString()
	slug!: string

	@IsOptional()
	@IsString()
	description?: string
}

class ProductPriceDto {
	@IsString()
	storeId!: string

	@IsString()
	currencyId!: string

	@IsEnum(PriceType)
	type!: PriceType

	@IsNumber()
	amount!: number
}

class ProductVariantDto {
	@IsOptional()
	@IsString()
	sizeId?: string

	@IsOptional()
	@IsString()
	colorId?: string

	@IsOptional()
	@IsNumber()
	stock?: number
}

class ProductPromotionItemDto {
	@IsString()
	promotionId!: string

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

export class CreateProductDto {
	@IsOptional()
	@IsString()
	storeId?: string

	@IsOptional()
	@IsString()
	categoryId?: string

	@IsOptional()
	@IsString()
	userId?: string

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
}

// update-product.dto.ts
export class UpdateProductDto extends CreateProductDto {}
