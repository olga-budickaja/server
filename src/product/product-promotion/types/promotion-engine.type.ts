import type {
	Promotion,
	PromotionAction,
	PromotionCondition,
	PromotionTarget
} from 'src/generated/prisma/client'
import { ActionType } from 'src/generated/prisma/enums'

export type PromotionWithRelations = Promotion & {
	conditions: PromotionCondition[]
	actions: PromotionAction[]
	targets: PromotionTarget[]
}

export interface AppliedDiscount {
	promotionId: string
	actionType: ActionType
	value: number
}

export interface PromotionIndex {
	product: Map<string, PromotionWithRelations[]>
	variant: Map<string, PromotionWithRelations[]>
	category: Map<string, PromotionWithRelations[]>
	cart: PromotionWithRelations[]
}
export interface BuyXGetYValue {
	buyQuantity: number
	getQuantity: number
	targetProductId?: string // якщо дія на конкретний продукт
	targetVariantId?: string // або варіант
	discountPercent?: number // наприклад 100% = безкоштовно
}
