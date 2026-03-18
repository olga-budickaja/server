import { Injectable } from '@nestjs/common'
import type {
	Promotion,
	PromotionAction,
	PromotionCondition
} from 'src/generated/prisma/client'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { Cart, CartWithDiscounts } from 'src/order/types/cart.type'

import {
	PromotionIndex,
	PromotionWithRelations
} from '../types/promotion-engine.type'

@Injectable()
export class PromotionEngineService {
	constructor(private prisma: PrismaService) {}

	// 🎯 Головний метод
	async applyPromotions(cart: Cart): Promise<CartWithDiscounts> {
		// 1️⃣ Завантажуємо всі активні promotions
		const promotions = await this.loadActivePromotions()

		// 2️⃣ Будуємо індекс для швидкого пошуку
		const index = this.buildPromotionIndex(promotions)

		// 3️⃣ Вибираємо кандидати на cart items
		const candidates = this.resolvePromotions(cart, index)

		// 4️⃣ Валідуємо умови
		const validPromotions = candidates.filter(p =>
			this.validatePromotion(p, cart)
		)

		// 5️⃣ Виконуємо дії і повертаємо результат
		return this.applyActions(validPromotions, cart)
	}

	// -------------------------------
	// 1️⃣ Завантаження активних promotions
	private async loadActivePromotions() {
		const now = new Date()
		return this.prisma.promotion.findMany({
			where: {
				isActive: true,
				startsAt: { lte: now },
				OR: [{ endsAt: null }, { endsAt: { gte: now } }]
			},
			include: {
				conditions: true,
				actions: true,
				targets: true
			},
			orderBy: { priority: 'desc' }
		})
	}

	// -------------------------------
	// 2️⃣ Побудова PromotionIndex
	private buildPromotionIndex(
		promotions: PromotionWithRelations[]
	): PromotionIndex {
		const index: PromotionIndex = {
			product: new Map(),
			variant: new Map(),
			category: new Map(),
			cart: []
		}

		for (const promo of promotions) {
			const triggers = promo.targets.filter(t => t.role === 'TRIGGER')

			if (!triggers.length) {
				index.cart.push(promo)
				continue
			}

			for (const trigger of triggers) {
				switch (trigger.type) {
					case 'PRODUCT':
						if (!index.product.has(trigger.entityId))
							index.product.set(trigger.entityId, [])
						index.product.get(trigger.entityId)!.push(promo)
						break
					case 'VARIANT':
						if (!index.variant.has(trigger.entityId))
							index.variant.set(trigger.entityId, [])
						index.variant.get(trigger.entityId)!.push(promo)
						break
					case 'CATEGORY':
						if (!index.category.has(trigger.entityId))
							index.category.set(trigger.entityId, [])
						index.category.get(trigger.entityId)!.push(promo)
						break
				}
			}
		}

		return index
	}

	// -------------------------------
	// 3️⃣ Вибір кандидатів
	private resolvePromotions(
		cart: Cart,
		index: PromotionIndex
	): PromotionWithRelations[] {
		const promotions = new Set<PromotionWithRelations>()

		for (const item of cart.items) {
			index.product.get(item.productId)?.forEach(p => promotions.add(p))
			index.variant.get(item.variantId)?.forEach(p => promotions.add(p))
			for (const categoryId of item.categoryIds) {
				index.category.get(categoryId)?.forEach(p => promotions.add(p))
			}
		}

		index.cart.forEach(p => promotions.add(p))
		return [...promotions]
	}

	// -------------------------------
	// 4️⃣ Валідація умов
	private validatePromotion(
		promo: Promotion & { conditions: PromotionCondition[] },
		cart: Cart
	): boolean {
		for (const cond of promo.conditions) {
			switch (cond.type) {
				case 'CART_TOTAL':
					if (!this.checkCartTotal(cond, cart)) return false
					break
				case 'QUANTITY':
					if (!this.checkQuantity(cond, cart)) return false
					break
				// інші типи можна додати
			}
		}
		return true
	}

	// -------------------------------
	// 5️⃣ Застосування акцій
	private applyActions(
		promotions: (Promotion & { actions: PromotionAction[] })[],
		cart: Cart
	): CartWithDiscounts {
		const result: CartWithDiscounts = { ...cart, discounts: [] }

		// сортуємо за priority
		promotions.sort((a, b) => b.priority - a.priority)

		for (const promo of promotions) {
			for (const action of promo.actions) {
				switch (action.type) {
					case 'PERCENT_DISCOUNT':
						this.applyPercentDiscount(action, result)
						break
					case 'FIXED_DISCOUNT':
						this.applyFixedDiscount(action, result)
						break
					case 'BUY_X_GET_Y':
						this.applyBuyXGetY(action, result)
						break
				}
			}

			if (!promo.stackable) break
		}

		return result
	}

	private checkCartTotal(cond: PromotionCondition, cart: Cart): boolean {
		const cartTotal = cart.items.reduce(
			(sum, item) => sum + item.price * item.quantity,
			0
		)
		const value = Number(cond.value)
		switch (cond.operator) {
			case 'GTE':
				return cartTotal >= value
			case 'GT':
				return cartTotal > value
			case 'LTE':
				return cartTotal <= value
			case 'LT':
				return cartTotal < value
			case 'EQ':
				return cartTotal === value
			default:
				return false
		}
	}

	private checkQuantity(cond: PromotionCondition, cart: Cart): boolean {
		const totalQty = cart.items.reduce(
			(sum, item) => sum + item.quantity,
			0
		)
		const value = Number(cond.value)
		switch (cond.operator) {
			case 'GTE':
				return totalQty >= value
			case 'GT':
				return totalQty > value
			case 'LTE':
				return totalQty <= value
			case 'LT':
				return totalQty < value
			case 'EQ':
				return totalQty === value
			default:
				return false
		}
	}

	private applyPercentDiscount(
		action: PromotionAction,
		cart: CartWithDiscounts
	) {
		const percent = Number(action.value)
		cart.items.forEach(item => {
			const discountAmount = (item.price * item.quantity * percent) / 100
			cart.discounts.push({
				promotionId: action.promotionId,
				actionType: action.type,
				value: discountAmount
			})
		})
	}

	private applyFixedDiscount(
		action: PromotionAction,
		cart: CartWithDiscounts
	) {
		const amount = Number(action.value)
		cart.discounts.push({
			promotionId: action.promotionId,
			actionType: action.type,
			value: amount
		})
	}

	private applyBuyXGetY(action: PromotionAction, cart: CartWithDiscounts) {
		if (!action.value) return

		// Парсимо Json
		let data: unknown
		if (typeof action.value === 'string') {
			try {
				data = JSON.parse(action.value)
			} catch {
				return // якщо не валідний JSON
			}
		} else {
			data = action.value
		}

		// Перевіряємо типи вручну
		if (
			typeof data !== 'object' ||
			data === null ||
			!('buyQuantity' in data) ||
			!('getQuantity' in data)
		) {
			return
		}

		const {
			buyQuantity,
			getQuantity,
			targetProductId,
			targetVariantId,
			discountPercent = 100
		} = data as {
			buyQuantity: number
			getQuantity: number
			targetProductId?: string
			targetVariantId?: string
			discountPercent?: number
		}

		for (const item of cart.items) {
			if (targetProductId && item.productId !== targetProductId) continue
			if (targetVariantId && item.variantId !== targetVariantId) continue

			const times = Math.floor(item.quantity / buyQuantity)
			if (times <= 0) continue

			const freeQty = times * getQuantity
			const discountAmount =
				item.price * freeQty * (discountPercent / 100)

			cart.discounts.push({
				promotionId: action.promotionId,
				actionType: action.type,
				value: discountAmount
			})
		}
	}
}
