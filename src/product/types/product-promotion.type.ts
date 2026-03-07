export type PriceData = {
	price: number
	currencyId: string
}

export type PromotionData = {
	type: 'PERCENT' | 'FIXED'
	value: number
	isActive: boolean
	endsAt?: Date | null
}

export type ProductVariantData = {
	productPromotionItems?: { promotion: PromotionData }[]
}

export type ProductWithPromotions = {
	prices: PriceData[]
	promotions?: PromotionData[]
	productPromotionItems?: { promotion: PromotionData }[]
	productVariants: ProductVariantData[]
}
