import { Injectable, NotFoundException } from '@nestjs/common'
import { RedisService } from 'src/libs/redis/redis.service'

// import { Cart } from '../types/cart.type'

@Injectable()
export class CartService {
	constructor(private redis: RedisService) {}

	// async getCart(userId: string): Promise<Cart> {
	// 	const cart = await this.redis.getJSON<Cart>(`cart:${userId}`)

	// 	if (!cart) {
	// 		throw new NotFoundException('Cart not found')
	// 	}

	// 	return cart
	// }

	// async saveCart(userId: string, cart: Cart) {
	// 	await this.redis.setJSON(`cart:${userId}`, cart, 60 * 60 * 24 * 7)
	// }

	// async clearCart(userId: string) {
	// 	await this.redis.del(`cart:${userId}`)
	// }
}
