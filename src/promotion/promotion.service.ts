import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { Media, Prisma } from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { MediaService } from 'src/media/media.service'
import { SlugService } from 'src/slug/slug.service'
import { StoreService } from 'src/store/store.service'
import { removeUndefined } from 'src/utils/remove-undefined.util'

import {
	ConditionDto,
	PromotionActionDto,
	PromotionDto,
	TargetDto,
	TranslationDto,
	UpdatePromotionDto
} from './dto/promotion.dto'
import { promotionAdminInclude } from './includes/promotion-admin.include'
import { promotionCatalogInclude } from './includes/promotion-catalog.include'
import { promotionUserInclude } from './includes/promotion-user.include copy'
import { SortBy, SortOrder } from './types/sorts.type'

@Injectable()
export class PromotionService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService,
		private readonly slugService: SlugService,
		private readonly storeService: StoreService
	) {}

	async findAll(
		storeId: string,
		lang: string = 'en',
		searchTerm: string,
		page = 1,
		limit = 10,
		sortBy: SortBy = 'startsAt',
		sortOrder: SortOrder = 'asc'
	) {
		await this.storeService.validateStore(storeId, lang)

		const where = {
			storeId,
			...this.getSearchTermFilter(searchTerm)
		}

		const promotions = await this.searchPromotions(
			where,
			storeId,
			lang,
			page,
			limit,
			sortBy,
			sortOrder
		)

		return this.promotionsWithMedia([...promotions.data])
	}

	async findActive(
		storeId: string,
		lang: string = 'en',
		searchTerm: string,
		page = 1,
		limit = 10,
		sortBy: SortBy = 'startsAt',
		sortOrder: SortOrder = 'asc'
	) {
		await this.storeService.validateStore(storeId, lang)

		const now = new Date()

		const where = {
			storeId,
			isActive: true,
			startsAt: { lte: now },
			OR: [{ endsAt: null }, { endsAt: { gte: now } }],
			...this.getSearchTermFilter(searchTerm)
		}

		const promotions = await this.searchPromotions(
			where,
			storeId,
			lang,
			page,
			limit,
			sortBy,
			sortOrder
		)

		return this.promotionsWithMedia([...promotions.data])
	}

	async findByEntityId(
		storeId: string,
		entityId: string,
		lang: string = 'en',
		searchTerm: string,
		page = 1,
		limit = 10,
		sortBy: SortBy = 'startsAt',
		sortOrder: SortOrder = 'asc'
	) {
		await this.storeService.validateStore(storeId, lang)

		const where: Prisma.PromotionWhereInput = {
			targets: {
				some: {
					entityId
				}
			},
			...this.getSearchTermFilter(searchTerm)
		}

		const promotions = await this.searchPromotions(
			where,
			storeId,
			lang,
			page,
			limit,
			sortBy,
			sortOrder
		)

		return this.promotionsWithMedia([...promotions.data])
	}

	async getByIdForAdmin(
		promotionId: string,
		storeId: string,
		userId: string,
		lang: string
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		const promotion = await this.prisma.promotion.findUnique({
			where: {
				id: promotionId
			},
			include: promotionAdminInclude
		})

		if (!promotion) {
			throw new NotFoundException(
				this.messageService.notFound('promotion', lang)
			)
		}

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: promotionId,
				objectType: 'PROMOTION'
			},
			orderBy: {
				order: 'asc'
			}
		})

		return { ...promotion, medias }
	}

	async getByIdForUser(promotionId: string, storeId: string, lang: string) {
		await this.storeService.validateStore(storeId, lang)

		const promotion = await this.prisma.promotion.findUnique({
			where: {
				id: promotionId
			},
			include: promotionUserInclude(lang)
		})

		if (!promotion) {
			throw new NotFoundException(
				this.messageService.notFound('promotion', lang)
			)
		}

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: promotionId,
				objectType: 'PROMOTION',
				translations: {
					some: { language: mapLanguage(lang) }
				}
			},
			orderBy: {
				order: 'asc'
			}
		})

		return { ...promotion, medias }
	}

	async create(
		storeId: string,
		userId: string,
		dto: PromotionDto,
		lang: string
	) {
		const { translations, conditions, actions, targets, ...promotionData } =
			dto

		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		return this.prisma.promotion.create({
			data: {
				storeId,
				...promotionData,

				translations: translations
					? {
							create: translations.map(t => ({
								storeId,
								language: t.language,
								title: t.title,
								description: t.description
							}))
						}
					: undefined,

				conditions: {
					create: conditions.map(c => ({
						type: c.type,
						operator: c.operator,
						value: c.value
							? JSON.stringify(c.value)
							: Prisma.JsonNull
					}))
				},

				actions: {
					create: actions.map(a => ({
						type: a.type,
						value: a.value
							? JSON.stringify(a.value)
							: Prisma.JsonNull
					}))
				},

				targets: {
					create: targets
						.filter(t => t.entityId !== undefined)
						.map(t => ({
							type: t.type,
							role: t.role,
							entityId: t.entityId as string
						}))
				}
			},
			include: {
				translations: true,
				conditions: true,
				actions: true,
				targets: true
			}
		})
	}

	async duplicate(
		storeId: string,
		userId: string,
		promotionId: string,
		lang: string
	) {
		const promotion = await this.getByIdForAdmin(
			promotionId,
			storeId,
			userId,
			lang
		)

		if (!promotion) {
			throw new NotFoundException(
				this.messageService.notFound('promotion', lang)
			)
		}

		const createDto: PromotionDto = {
			type: promotion.type,
			priority: promotion.priority,
			isActive: promotion.isActive,
			stackable: promotion.stackable,
			startsAt: promotion.startsAt.toISOString(),
			endsAt: promotion.endsAt?.toISOString(),
			translations: promotion.translations.map(t => ({
				language: t.language,
				title: t.title + ' (Copy)',
				description: t.description ?? undefined
			})),
			conditions: promotion.conditions.map(c => ({
				type: c.type,
				operator: c.operator,
				value: c.value
					? (JSON.parse(c.value as string) as NonNullable<
							ConditionDto['value']
						>)
					: undefined
			})),
			actions: promotion.actions.map(a => ({
				type: a.type,
				value: a.value
					? (JSON.parse(a.value as string) as NonNullable<
							PromotionActionDto['value']
						>)
					: undefined
			})),
			targets: promotion.targets.map(t => ({
				type: t.type,
				role: t.role,
				entityId: t.entityId
			}))
		}

		const newPromotion = await this.create(storeId, userId, createDto, lang)

		return newPromotion
	}

	async update(
		storeId: string,
		userId: string,
		promotionId: string,
		dto: UpdatePromotionDto,
		lang: string = 'en'
	) {
		const { translations, conditions, actions, targets, ...promotionData } =
			dto

		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		const cleanData = removeUndefined(promotionData)

		if (Object.keys(cleanData).length) {
			await this.prisma.promotion.update({
				where: { id: promotionId },
				data: cleanData
			})
		}

		if (Object.keys(promotionData).length) {
			await this.prisma.promotion.update({
				where: { id: promotionId },
				data: { ...promotionData }
			})
		}

		if (translations)
			await this.upsertTranslations(promotionId, storeId, translations)
		if (conditions) {
			await this.updateConditions(promotionId, conditions)
		}

		if (actions) {
			await this.updateActions(promotionId, actions)
		}

		if (targets) {
			await this.updateTargets(promotionId, targets)
		}

		return this.prisma.promotion.findUniqueOrThrow({
			where: { id: promotionId },
			include: promotionCatalogInclude(lang)
		})
	}

	async delete(
		storeId: string,
		promotionId: string,
		userId: string,
		lang: string
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		const medias = await this.mediaService.findByObjectId(promotionId)

		if (medias.length > 0) {
			await this.mediaService.deleteByObjectId(promotionId)
		}

		await this.slugService.deleteSlugsForEntity(
			storeId,
			promotionId,
			'PROMOTION'
		)

		return this.prisma.promotion.delete({
			where: { id: promotionId }
		})
	}

	private async searchPromotions(
		where: Prisma.PromotionWhereInput,
		storeId: string,
		lang: string,
		page = 1,
		limit = 10,
		sortBy: SortBy = 'title',
		sortOrder: SortOrder = 'asc'
	) {
		const skip = (page - 1) * limit

		await this.storeService.validateStore(storeId, lang)

		let orderBy: Prisma.PromotionOrderByWithRelationInput = {}

		switch (sortBy) {
			case 'createdAt':
			case 'updatedAt':
			case 'startsAt':
				orderBy = { [sortBy]: sortOrder }
				break
			case 'priority':
				orderBy = { priority: sortOrder }
				break
			default:
				orderBy = { startsAt: 'asc' }
		}

		const promotions = await this.prisma.promotion.findMany({
			where,
			include: promotionCatalogInclude(lang),
			skip,
			take: limit,
			orderBy
		})

		if (sortBy === 'title') {
			promotions.sort((a, b) => {
				const aTitle = a.translations[0]?.title ?? ''
				const bTitle = b.translations[0]?.title ?? ''
				return sortOrder === 'asc'
					? aTitle.localeCompare(bTitle)
					: bTitle.localeCompare(aTitle)
			})
		}

		const total = await this.prisma.promotion.count({ where })

		return {
			data: promotions,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	private getSearchTermFilter(searchTerm: string) {
		return searchTerm
			? {
					translations: {
						some: {
							title: {
								contains: searchTerm,
								mode: Prisma.QueryMode.insensitive
							},
							description: {
								contains: searchTerm,
								mode: Prisma.QueryMode.insensitive
							}
						}
					}
				}
			: {}
	}

	private async promotionsWithMedia<T extends { id: string }>(
		promotions: T[]
	): Promise<(T & { media: Media[] })[]> {
		const promotionIds = promotions.map(p => p.id)

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: { in: promotionIds },
				objectType: 'PROMOTION'
			},
			orderBy: {
				order: 'asc'
			}
		})

		const mediaMap = medias.reduce(
			(acc, media) => {
				if (!acc[media.objectId]) acc[media.objectId] = []
				acc[media.objectId].push(media)
				return acc
			},
			{} as Record<string, Media[]>
		)

		return promotions.map(promotion => ({
			...promotion,
			media: mediaMap[promotion.id] ?? []
		}))
	}

	private async upsertTranslations(
		promotionId: string,
		storeId: string,
		translations: TranslationDto[]
	) {
		if (!translations?.length) return
		for (let i = 0; i < translations.length; i++) {
			const t = translations[i]
			await this.prisma.promotionTranslation.upsert({
				where: {
					promotionId_language: { promotionId, language: t.language }
				},
				update: { title: t.title, description: t.description },
				create: {
					promotionId,
					storeId,
					language: t.language,
					title: t.title,
					description: t.description
				}
			})
		}
	}

	private async updateConditions(
		promotionId: string,
		conditions: ConditionDto[]
	) {
		if (!conditions?.length) return

		await this.prisma.promotionCondition.deleteMany({
			where: { promotionId }
		})

		await this.prisma.promotionCondition.createMany({
			data: conditions.map(c => ({
				promotionId,
				type: c.type,
				operator: c.operator,
				value: c.value ? JSON.stringify(c.value) : Prisma.JsonNull
			}))
		})
	}

	private async updateActions(
		promotionId: string,
		actions: PromotionActionDto[]
	) {
		if (!actions?.length) return

		await this.prisma.promotionAction.deleteMany({
			where: { promotionId }
		})

		await this.prisma.promotionAction.createMany({
			data: actions.map(a => ({
				promotionId,
				type: a.type,
				value: a.value ? JSON.stringify(a.value) : Prisma.JsonNull
			}))
		})
	}

	private async updateTargets(promotionId: string, targets: TargetDto[]) {
		if (!targets?.length) return

		await this.prisma.promotionTarget.deleteMany({
			where: { promotionId }
		})

		await this.prisma.promotionTarget.createMany({
			data: targets
				.filter(t => t.entityId !== undefined)
				.map(t => ({
					promotionId,
					type: t.type,
					role: t.role,
					entityId: t.entityId as string
				}))
		})
	}
}
