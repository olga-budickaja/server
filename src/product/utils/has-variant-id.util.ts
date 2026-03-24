import {
	ProductVariantDto,
	UpdateProductVariantDto
} from '../dto/create-product.dto'

export function hasVariantId(
	v: ProductVariantDto | UpdateProductVariantDto
): v is UpdateProductVariantDto {
	return 'variantId' in v
}
