import {
	Promotion,
	PromotionAction,
	PromotionType
} from 'src/generated/prisma/client'

export function calculatePriceWithPromotions(
	basePrice: number,
	promotions: (Promotion & { actions: PromotionAction[] })[]
): { finalPrice: number; discount: number } {
	const discount = promotions.reduce((max, promo) => {
		let value = 0
		const action = promo.actions[0]
		if (!action) return max

		const val = typeof action.value === 'number' ? action.value : 0

		if (promo.type === PromotionType.PERCENT) {
			value = (basePrice * val) / 100
		}
		if (promo.type === PromotionType.FIXED) {
			value = val
		}
		return Math.max(max, value)
	}, 0)

	return {
		finalPrice: Math.max(basePrice - discount, 0),
		discount
	}
}
