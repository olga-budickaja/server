import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { EnumUserRole } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaService } from 'src/media/media.service'
import { createSlug } from 'src/utils/slugify'

import { CreateStoreDto } from './dto/create-store.dto'
import { RemoveStoreStaffDto } from './dto/remove-store-staff.dto'
import { UpdateStoreDto } from './dto/update-store.dto'

@Injectable()
export class StoreService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService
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
				colors: true,
				seo: true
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

		const storesWithPreview = stores.map(store => ({
			...store,
			preview: previewMap.get(store.id) ?? null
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
				seo: true,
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

		return { ...store, medias }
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

		const slugs = await this.generateUniqueSlug(
			dto.translations.map(t => t.title)
		)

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
							create: dto.translations.map((t, i) => ({
								language: t.language,
								title: t.title,
								description: t.description,
								slug: slugs[i]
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
			? await Promise.all(
					dto.translations.map(async t => {
						const [slug] = await this.generateUniqueSlug([t.title])
						return {
							language: t.language,
							title: t.title,
							description: t.description,
							slug
						}
					})
				)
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

		return this.prisma.storeStaff.createMany({
			data: createData,
			skipDuplicates: true
		})
	}

	async removeStaff(
		storeId: string,
		userId: string,
		dto: RemoveStoreStaffDto,
		lang: string
	) {
		await this.getById(storeId, userId, lang)
		return this.prisma.storeStaff.deleteMany({
			where: {
				storeId,
				userId: { in: dto.userIds }
			}
		})
	}

	async delete(storeId: string, ownerId: string, lang: string) {
		await this.getById(storeId, ownerId, lang)

		await this.mediaService.deleteByObjectId(storeId)

		return this.prisma.store.delete({
			where: { id: storeId, ownerId }
		})
	}

	private async generateUniqueSlug(titles: string[]): Promise<string[]> {
		const slugs: string[] = []

		for (const title of titles) {
			const baseSlug = createSlug(title)
			let slug = baseSlug
			let count = 1

			while (true) {
				const [cat, prod, store] = await Promise.all([
					this.prisma.category.findFirst({
						where: { translations: { some: { slug } } }
					}),
					this.prisma.product.findFirst({
						where: { translations: { some: { slug } } }
					}),
					this.prisma.store.findFirst({
						where: { translations: { some: { slug } } }
					})
				])

				if (!cat && !prod && !store) break

				slug = `${baseSlug}-${count}`
				count++
			}

			slugs.push(slug)
		}

		return slugs
	}
}
