import {
	Promotion,
	PromotionAction,
	PromotionEntityType,
	PromotionTranslation
} from 'src/generated/prisma/client'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { PromotionBadgeUi } from 'src/promotion/types/bage.type'

export function generateBadges(
	productPromotions: (Promotion & {
		actions: PromotionAction[]
		translations?: PromotionTranslation[]
	})[],
	createdAt: Date,
	lang: string
): PromotionBadgeUi[] {
	const now = new Date()

	const validPromotions = productPromotions.filter(p => {
		const starts = p.startsAt
		const ends = p.endsAt

		const isActive =
			p.isActive && (!starts || starts <= now) && (!ends || ends >= now)

		return isActive
	})

	const badges: PromotionBadgeUi[] = validPromotions
		.map(p => buildPromotionBadgeUi(p, lang))
		.filter((b): b is PromotionBadgeUi => Boolean(b))
		.sort((a, b) => b.priority - a.priority) //
		.slice(0, 2)

	const isNewProduct = (createdAt: Date) => {
		const now = new Date()
		const diffInDays =
			(now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
		return diffInDays <= 30
	}

	if (isNewProduct(createdAt)) {
		badges.push({
			id: 'new',
			type: 'label',
			text: 'New',
			color: 'black',
			background: 'outline',
			priority: 1
		})
	}

	return badges
}

export async function getBadgesByEntity(
	prisma: PrismaService,
	entityId: string,
	type: PromotionEntityType,
	createdAt: Date,
	lang: string
) {
	const promotionTargets = await prisma.promotionTarget.findMany({
		where: {
			type,
			entityId
		},
		include: {
			promotion: { include: { actions: true } }
		}
	})

	const categoryPromotions = promotionTargets.map(pt => pt.promotion)

	const badges = generateBadges(categoryPromotions, createdAt, lang)

	return badges ?? []
}

function buildPromotionBadgeUi(
	promotion: Promotion & {
		actions: PromotionAction[]
		translations?: PromotionTranslation[]
	},
	lang: string
): PromotionBadgeUi | null {
	const action = promotion.actions?.[0]
	if (!action) return null

	const translation = promotion.translations?.find(t => t.language === lang)
	const title = translation?.title

	switch (action.type) {
		case 'PERCENT_DISCOUNT':
			return {
				id: promotion.id,
				type: 'discount',
				text: `-${Number(action.value)}%`,
				color: 'red',
				background: 'solid',
				priority: promotion.priority
			}
		case 'FIXED_DISCOUNT':
			return {
				id: promotion.id,
				type: 'discount',
				text: `-${Number(action.value)}`,
				color: 'red',
				background: 'solid',
				priority: promotion.priority
			}
		case 'FREE_SHIPPING':
			return {
				id: promotion.id,
				type: 'shipping',
				text: 'Free shipping',
				color: 'green',
				background: 'outline',
				priority: promotion.priority,
				icon: 'truck'
			}
		case 'BUY_X_GET_Y':
			return {
				id: promotion.id,
				type: 'bundle',
				text: title ?? '2=1',
				color: 'blue',
				background: 'solid',
				priority: promotion.priority
			}
		default:
			return null
	}
}
