import { Injectable } from '@nestjs/common'
import { RedisService } from 'src/libs/redis/redis.service'
import { PromotionEngineService } from 'src/product/product-promotion/promotion-engine/promotion-engine.service'

import { Cart, CartWithDiscounts } from '../types/cart.type'

@Injectable()
export class CartService {
	constructor(
		private redis: RedisService,
		private promotionEngine: PromotionEngineService
	) {}

	async getCart(userId: string): Promise<CartWithDiscounts> {
		const cart = await this.redis.getJSON<Cart>(`cart:${userId}`)
		const baseCart: Cart = cart ?? { items: [] }

		const cartWithDiscounts =
			await this.promotionEngine.applyPromotions(baseCart)

		return cartWithDiscounts
	}

	async saveCart(userId: string, cart: Cart) {
		await this.redis.setJSON(`cart:${userId}`, cart, 60 * 60 * 24 * 7)
	}

	async clearCart(userId: string) {
		await this.redis.del(`cart:${userId}`)
	}
}
