import { Injectable } from '@nestjs/common'

import { CartService } from './cart/cart.service'

@Injectable()
export class OrderService {
	constructor(private cartService: CartService) {}

	// Розрахунок замовлення перед оплатою
	// async checkout(userId: string) {
	// 	const cart = await this.cartService.getCart(userId)

	// 	const totalPrice = cart.items.reduce(
	// 		(sum, item) => sum + item.price * item.quantity,
	// 		0
	// 	)

	// 	const totalDiscount = cart.discounts.reduce(
	// 		(sum, d) => sum + d.value,
	// 		0
	// 	)

	// 	const finalTotal = totalPrice - totalDiscount

	// 	return {
	// 		items: cart.items,
	// 		discounts: cart.discounts,
	// 		totalPrice,
	// 		totalDiscount,
	// 		finalTotal
	// 	}
	// }
}
