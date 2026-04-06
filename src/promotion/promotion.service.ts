/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, NotFoundException } from '@nestjs/common'
import {
	Media,
	Prisma,
	Slug,
	SlugEntityType
} from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { MediaService } from 'src/media/media.service'
import { SlugService } from 'src/slug/slug.service'
import { StoreService } from 'src/store/store.service'
import { removeUndefined } from 'src/utils/remove-undefined.util'

import {
	ConditionDto,
	PromotionActionDto,
	PromotionDto,
	TargetDto,
	UpdatePromotionDto
} from './dto/promotion.dto'
import { promotionAdminInclude } from './includes/promotion-admin.include'
import { promotionCatalogInclude } from './includes/promotion-catalog.include'
import { promotionUserInclude } from './includes/promotion-user.include copy'
import {
	EntityCreateInput,
	EntityDto,
	EntityModel,
	EntityUpdateInput
} from './types/entity.type'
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

	async getBadgesForEntity(
		storeId: string,
		entityId: string,
		lang: string = 'en',
		limit = 3
	) {
		await this.storeService.validateStore(storeId, lang)

		const now = new Date()
		const promotions = await this.prisma.promotion.findMany({
			where: {
				storeId,
				isActive: true,
				startsAt: { lte: now },
				OR: [{ endsAt: null }, { endsAt: { gte: now } }],
				targets: {
					some: { entityId }
				}
			},
			select: {
				id: true,
				type: true,
				priority: true,
				translations: {
					where: { language: mapLanguage(lang) },
					select: { title: true, description: true }
				}
			},
			orderBy: { priority: 'desc' },
			take: limit
		})

		const promotionWithMedia = await this.promotionsWithMedia(promotions)

		return promotionWithMedia.map(promo => ({
			id: promo.id,
			type: promo.type,
			medias: promo.media,
			title: promo.translations[0]?.title || '',
			description: promo.translations[0]?.description || ''
		}))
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

		return this.prisma.$transaction(async tx => {
			if (Object.keys(cleanData).length) {
				await tx.promotion.update({
					where: { id: promotionId },
					data: cleanData
				})
			}

			if (Object.keys(promotionData).length) {
				await tx.promotion.update({
					where: { id: promotionId },
					data: { ...promotionData }
				})
			}

			if (translations?.length) {
				for (const t of translations) {
					await tx.promotionTranslation.upsert({
						where: {
							promotionId_language: {
								promotionId,
								language: t.language
							}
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

			if (conditions?.length) {
				await this.upsertEntities(
					promotionId,
					conditions as (ConditionDto & { id?: string })[],
					'promotionCondition',
					c => ({
						type: c.type,
						operator: c.operator,
						value: c.value
							? JSON.stringify(c.value)
							: Prisma.JsonNull
					})
				)
			}

			if (actions?.length) {
				await this.upsertEntities(
					promotionId,
					actions as (PromotionActionDto & { id?: string })[],
					'promotionAction',
					a => ({
						type: a.type,
						value: a.value
							? JSON.stringify(a.value)
							: Prisma.JsonNull
					})
				)
			}

			if (targets?.length) {
				await this.upsertEntities(
					promotionId,
					targets as (TargetDto & { id?: string })[],
					'promotionTarget',
					t => ({
						type: t.type,
						role: t.role,
						entityId: t.entityId as string
					})
				)
			}

			return tx.promotion.findUniqueOrThrow({
				where: { id: promotionId },
				include: promotionCatalogInclude(lang)
			})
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

	private async upsertEntities<T extends EntityModel>(
		promotionId: string,
		entities: EntityDto<T> | EntityDto<T>[],
		model: T,
		mapData: (
			entity: EntityDto<T>
		) => EntityCreateInput<T> | EntityUpdateInput<T>
	): Promise<void> {
		const entitiesArray = Array.isArray(entities) ? entities : [entities]
		if (!entitiesArray?.length) return

		const existingIds = await this.getExistingEntityIds(promotionId, model)
		const sentIds = entitiesArray.filter(e => e.id).map(e => e.id)
		const idsToDelete = existingIds.filter(id => !sentIds.includes(id))

		if (idsToDelete.length) {
			await this.deleteEntities(model, idsToDelete)
		}

		for (const entity of entitiesArray) {
			const data = mapData(entity)
			if (entity.id) {
				await this.updateEntity(
					model,
					entity.id,
					data as EntityUpdateInput<T>
				)
			} else {
				await this.createEntity(
					model,
					promotionId,
					data as EntityCreateInput<T>
				)
			}
		}
	}

	private async getExistingEntityIds(
		promotionId: string,
		model: 'promotionCondition' | 'promotionAction' | 'promotionTarget'
	): Promise<string[]> {
		switch (model) {
			case 'promotionCondition':
				return (
					await this.prisma.promotionCondition.findMany({
						where: { promotionId },
						select: { id: true }
					})
				).map(e => e.id)
			case 'promotionAction':
				return (
					await this.prisma.promotionAction.findMany({
						where: { promotionId },
						select: { id: true }
					})
				).map(e => e.id)
			case 'promotionTarget':
				return (
					await this.prisma.promotionTarget.findMany({
						where: { promotionId },
						select: { id: true }
					})
				).map(e => e.id)
		}
	}

	private async deleteEntities(
		model: 'promotionCondition' | 'promotionAction' | 'promotionTarget',
		ids: string[]
	): Promise<void> {
		switch (model) {
			case 'promotionCondition':
				await this.prisma.promotionCondition.deleteMany({
					where: { id: { in: ids } }
				})
				break
			case 'promotionAction':
				await this.prisma.promotionAction.deleteMany({
					where: { id: { in: ids } }
				})
				break
			case 'promotionTarget':
				await this.prisma.promotionTarget.deleteMany({
					where: { id: { in: ids } }
				})
				break
		}
	}

	private async updateEntity(
		model: EntityModel,
		id: string,
		data:
			| Prisma.PromotionConditionUpdateInput
			| Prisma.PromotionActionUpdateInput
			| Prisma.PromotionTargetUpdateInput
	): Promise<void> {
		if (model === 'promotionCondition') {
			await this.prisma.promotionCondition.update({
				where: { id },
				data: data as Prisma.PromotionConditionUpdateInput
			})
		} else if (model === 'promotionAction') {
			await this.prisma.promotionAction.update({
				where: { id },
				data: data as Prisma.PromotionActionUpdateInput
			})
		} else if (model === 'promotionTarget') {
			await this.prisma.promotionTarget.update({
				where: { id },
				data: data as Prisma.PromotionTargetUpdateInput
			})
		}
	}

	private async createEntity(
		model: EntityModel,
		promotionId: string,
		data:
			| Prisma.PromotionConditionUncheckedCreateInput
			| Prisma.PromotionActionUncheckedCreateInput
			| Prisma.PromotionTargetUncheckedCreateInput
	): Promise<void> {
		if (model === 'promotionCondition') {
			const { promotionId: __, ...rest } =
				data as Prisma.PromotionConditionUncheckedCreateInput
			await this.prisma.promotionCondition.create({
				data: { promotionId, ...rest }
			})
		} else if (model === 'promotionAction') {
			const { promotionId: __, ...rest } =
				data as Prisma.PromotionActionUncheckedCreateInput
			await this.prisma.promotionAction.create({
				data: { promotionId, ...rest }
			})
		} else if (model === 'promotionTarget') {
			const { promotionId: __, ...rest } =
				data as Prisma.PromotionTargetUncheckedCreateInput
			await this.prisma.promotionTarget.create({
				data: { promotionId, ...rest }
			})
		}
	}
}
