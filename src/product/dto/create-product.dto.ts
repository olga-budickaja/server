import { Type } from 'class-transformer'
import {
	IsArray,
	IsBoolean,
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

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductPriceDto)
	prices?: ProductPriceDto[]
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
	@IsNumber()
	basePrice?: number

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
	@Type(() => ProductVariantDto)
	variants?: ProductVariantDto[]

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	relatedProductIds?: string[]

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductAttributeDto)
	attributes?: ProductAttributeDto[]
}

export class UpdateProductVariantDto extends ProductVariantDto {
	@IsOptional()
	@IsString()
	variantId?: string
}
export class UpdateProductDto extends CreateProductDto {
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UpdateProductVariantDto)
	declare variants?: UpdateProductVariantDto[]
}
