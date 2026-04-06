export interface PromotionBadgeUi {
	id: string
	type: 'discount' | 'label' | 'shipping' | 'bundle'
	text: string
	color: 'red' | 'green' | 'black' | 'blue' | 'orange'
	background: 'solid' | 'outline'
	priority: number
	icon?: string
}
