import { Media, Prisma, ProductAttribute } from 'src/generated/prisma/client'

import { productAdminInclude } from '../includes/product-admin.include'
import { productBreadcrumbsInclude } from '../includes/product-breadcrumbs.include'
import { productCatalogInclude } from '../includes/product-catalog.include'
import { productUserInclude } from '../includes/product-user.include'

export type AdminVariantWithPromo =
	AdminProductPayload['productVariants'][number] & {
		basePrice: number
		finalPrice: number
		discount: number
	}

export type UserVariantWithPromo =
	UserProductPayload['productVariants'][number] & {
		basePrice: number
		finalPrice: number
		discount: number
	}

export type AdminProductPayload = Prisma.ProductGetPayload<{
	include: typeof productAdminInclude
}>

export type UserProductPayload = Prisma.ProductGetPayload<{
	include: ReturnType<typeof productUserInclude>
}>

export type ProductBreadcrumbsPayload = Prisma.ProductGetPayload<{
	include: ReturnType<typeof productBreadcrumbsInclude>
}>

export type ProductPayload = AdminProductPayload | UserProductPayload

export type ProductVariantPayload =
	| AdminProductPayload['productVariants'][number]
	| UserProductPayload['productVariants'][number]

export type ProductVariantWithAttribute = ProductVariantPayload & {
	attributes: ProductAttribute[]
}

export type AdminProductWithPromotions = AdminProductPayload & {
	productVariants: AdminVariantWithPromo[]
	media?: Media[]
}

export type UserProductWithPromotions = UserProductPayload & {
	productVariants: UserVariantWithPromo[]
	media?: Media[]
}

export type ProductWithPromotionsPayload =
	| AdminProductWithPromotions
	| UserProductWithPromotions

export type ProductCatalogPayload = Prisma.ProductGetPayload<{
	include: ReturnType<typeof productCatalogInclude>
}>

export type ProductCatalogWithPromotions = ProductCatalogPayload & {
	productVariants: (ProductCatalogPayload['productVariants'][number] & {
		basePrice: number
		finalPrice: number
		discount: number
	})[]
	media?: Media[]
}
