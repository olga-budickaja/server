import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { Prisma } from 'src/generated/prisma/client'
import { EnumUserRole } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { RedisService } from 'src/libs/redis/redis.service'
import { MediaService } from 'src/media/media.service'

import { CreateStoreDto } from './dto/create-store.dto'
import { RemoveStoreStaffDto } from './dto/remove-store-staff.dto'
import { UpdateStoreDto } from './dto/update-store.dto'

const STORE_CACHE_TTL = 60

@Injectable()
export class StoreService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService,
		private readonly redis: RedisService
	) {}

	async getAll(userId: string, page = 1, limit = 10) {
		const skip = (page - 1) * limit

		const stores = await this.prisma.store.findMany({
			where: {
				OR: [
					{ ownerId: userId },
					{ staffs: { some: { userId } } },
					{ staffs: { some: { user: { role: 'ADMIN' } } } }
				]
			},
			include: {
				staffs: {
					include: {
						user: true
					}
				},
				translations: true,
				colors: true
			},
			skip,
			take: limit,
			orderBy: { createdAt: 'desc' }
		})

		const storeIds = stores.map(s => s.id)

		const media = await this.prisma.media.findMany({
			where: {
				objectId: { in: storeIds },
				objectType: 'STORE',
				type: 'PREVIEW'
			}
		})

		const previewMap = new Map<string, (typeof media)[number]>()

		for (const m of media) {
			if (!previewMap.has(m.objectId)) {
				previewMap.set(m.objectId, m)
			}
		}

		const slugs = await this.prisma.slugCache.findMany({
			where: {
				entityType: 'STORE',
				entityId: { in: storeIds }
			}
		})

		const slugMap = new Map<string, typeof slugs>()

		for (const slug of slugs) {
			if (!slugMap.has(slug.entityId)) {
				slugMap.set(slug.entityId, [])
			}
			slugMap.get(slug.entityId)!.push(slug)
		}

		const storesWithPreview = stores.map(store => ({
			...store,
			preview: previewMap.get(store.id) ?? null,
			slugs: slugMap.get(store.id) ?? []
		}))

		const total = await this.prisma.store.count({
			where: {
				OR: [
					{ ownerId: userId },
					{ staffs: { some: { userId } } },
					{ staffs: { some: { user: { role: 'ADMIN' } } } }
				]
			}
		})

		return {
			data: storesWithPreview,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	async getById(storeId: string, userId?: string, lang: string = 'en') {
		const orConditions: Prisma.StoreWhereInput[] = [
			{ staffs: { some: { user: { role: 'ADMIN' } } } }
		]

		if (userId) {
			orConditions.push(
				{ ownerId: userId },
				{ staffs: { some: { userId } } }
			)
		}

		const store = await this.prisma.store.findFirst({
			where: {
				id: storeId,
				OR: [
					{ ownerId: userId },
					{ staffs: { some: { userId } } },
					{ staffs: { some: { user: { role: 'ADMIN' } } } }
				]
			},
			include: {
				staffs: {
					include: {
						user: true
					}
				},
				translations: true,
				colors: true
			}
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: storeId,
				objectType: 'STORE'
			},
			include: {
				translations: true,
				microdata: true
			},
			orderBy: {
				order: 'asc'
			}
		})

		const slugs = await this.prisma.slugCache.findMany({
			where: {
				entityType: 'STORE',
				entityId: storeId
			},
			select: {
				language: true,
				slug: true
			}
		})

		const seo = await this.prisma.seo.findMany({
			where: { entityId: store.id, entityType: 'STORE' }
		})

		return { ...store, medias, slugs, seo }
	}

	async create(dto: CreateStoreDto, ownerId: string, lang: string = 'en') {
		const user = await this.prisma.user.findUnique({
			where: { id: ownerId }
		})

		if (!user) {
			throw new BadRequestException(
				this.messageService.notFound('user', lang)
			)
		}

		if (user?.role !== EnumUserRole.ADMIN) {
			throw new BadRequestException(
				this.messageService.required('admin', lang)
			)
		}

		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		return this.prisma.store.create({
			data: {
				ownerId,
				baseCurrencyId: dto.baseCurrencyId,
				name: dto.name,
				supportEmail: dto.supportEmail,
				contactEmail: dto.contactEmail,
				address: dto.address ?? '',
				translations: dto.translations
					? {
							create: dto.translations.map(t => ({
								language: t.language,
								title: t.title,
								description: t.description
							}))
						}
					: undefined
			},
			include: {
				translations: true
			}
		})
	}

	async update(
		userId: string,
		storeId: string,
		dto: UpdateStoreDto,
		lang: string = 'en'
	) {
		await this.getById(storeId, userId, lang)

		const translationsData = dto.translations
			? dto.translations.map(t => ({
					language: t.language,
					title: t.title,
					description: t.description
				}))
			: []

		const updatedStore = await this.prisma.store.update({
			where: { id: storeId },
			data: {
				ownerId: dto.ownerId,
				baseCurrencyId: dto.baseCurrencyId,
				translations: dto.translations
					? {
							deleteMany: {},
							create: translationsData
						}
					: undefined
			},
			include: {
				translations: true,
				staffs: true
			}
		})

		await this.invalidateStoreCache(storeId)
		return updatedStore
	}

	async addStaff(
		storeId: string,
		userId: string,
		dto: { userIds: string[] },
		lang: string
	) {
		await this.getById(storeId, userId, lang)

		if (!dto.userIds?.length) {
			const message = this.messageService.notFound('staffs', lang)
			throw new BadRequestException(message)
		}

		const createData = dto.userIds.map(id => ({
			storeId,
			userId: id
		}))

		const result = await this.prisma.storeStaff.createMany({
			data: createData,
			skipDuplicates: true
		})
		await this.invalidateStoreCache(storeId)
		return result
	}

	async removeStaff(
		storeId: string,
		userId: string,
		dto: RemoveStoreStaffDto,
		lang: string
	) {
		await this.getById(storeId, userId, lang)
		const result = await this.prisma.storeStaff.deleteMany({
			where: {
				storeId,
				userId: { in: dto.userIds }
			}
		})
		await this.invalidateStoreCache(storeId)
		return result
	}

	async delete(storeId: string, ownerId: string, lang: string) {
		await this.getById(storeId, ownerId, lang)

		await this.mediaService.deleteByObjectId(storeId)

		const result = await this.prisma.store.delete({
			where: { id: storeId, ownerId }
		})
		await this.invalidateStoreCache(storeId)
		return result
	}

	async validateStore(storeId: string, lang: string) {
		const cacheKey = `store:${storeId}`
		const cached = await this.redis.getJSON<
			Awaited<ReturnType<typeof this.fetchStoreForValidation>>
		>(cacheKey)

		if (cached) return cached

		const store = await this.fetchStoreForValidation(storeId)

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		await this.redis.setJSON(cacheKey, store, STORE_CACHE_TTL)
		return store
	}

	private async fetchStoreForValidation(storeId: string) {
		return this.prisma.store.findUnique({
			where: { id: storeId },
			include: { staffs: true, translations: true }
		})
	}

	private invalidateStoreCache(storeId: string) {
		return this.redis.del(`store:${storeId}`)
	}

	async validateStoreByCreateEdit(
		storeId: string,
		userId: string,
		lang: string
	) {
		const store = await this.validateStore(storeId, lang)

		const isOwner = store.ownerId === userId
		const isStaff = store.staffs.some(staff => staff.userId === userId)

		if (!isOwner && !isStaff) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		return store
	}
}
