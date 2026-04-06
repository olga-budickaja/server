import { Prisma } from 'src/generated/prisma/client'

import {
	ConditionDto,
	PromotionActionDto,
	TargetDto
} from '../dto/promotion.dto'

export type EntityModel =
	| 'promotionCondition'
	| 'promotionAction'
	| 'promotionTarget'

export type EntityDto<T extends EntityModel> = T extends 'promotionCondition'
	? ConditionDto & { id?: string }
	: T extends 'promotionAction'
		? PromotionActionDto & { id?: string }
		: T extends 'promotionTarget'
			? TargetDto & { id?: string }
			: never

export type EntityCreateInput<T extends EntityModel> =
	T extends 'promotionCondition'
		? Prisma.PromotionConditionUncheckedCreateInput
		: T extends 'promotionAction'
			? Prisma.PromotionActionUncheckedCreateInput
			: T extends 'promotionTarget'
				? Prisma.PromotionTargetUncheckedCreateInput
				: never

export type EntityUpdateInput<T extends EntityModel> =
	T extends 'promotionCondition'
		? Prisma.PromotionConditionUpdateInput
		: T extends 'promotionAction'
			? Prisma.PromotionActionUpdateInput
			: T extends 'promotionTarget'
				? Prisma.PromotionTargetUpdateInput
				: never

export interface CatalogEntityPayload {
	id: string
	[key: string]: any
}

export interface PromoBadge {
	id: string
	type: string
	title: string
	description: string
}
