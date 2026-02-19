import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma.service';
import { MessagesService } from 'src/languages/messages/messages.service';
import { createSlug } from 'src/utils/slugify';



import { CreateStoreDto } from './dto/create-store.dto';
import { RemoveStoreStaffDto } from './dto/remove-store-staff.dto';
import { UpdateStoreDto } from './dto/update-store.dto';














@Injectable()
export class StoreService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService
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
				}
			},
			skip,
			take: limit,
			orderBy: { createdAt: 'desc' }
		})

		const storeIds = stores.map(s => s.id)

		const media = await this.prisma.media.findMany({
			where: {
				objectId: { in: storeIds },
				objectType: 'STORE'
			}
		})

		const storesWithImages = stores.map(store => ({
			...store,
			images: media.filter(m => m.objectId === store.id)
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
			data: storesWithImages,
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
				}
			}
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('messages.not_found.store', lang)
			)
		}

		const medias = await this.prisma.media.findMany({
			where: {
				objectId: storeId,
				objectType: 'STORE'
			},
			orderBy: {
				order: 'asc'
			}
		})

		return { ...store, medias }
	}

	// async create(userId: string, dto: CreateStoreDto) {
	// 	const slug = await this.generateUniqueSlug(dto.title)
	// 	return this.prisma.store.create({
	// 		data: {
	// 			title: dto.title,
	// 			slug,
	// 			ownerId: userId
	// 		}
	// 	})
	// }

	// async update(
	// 	storeId: string,
	// 	userId: string,
	// 	dto: UpdateStoreDto,
	// 	lang: string
	// ) {
	// 	await this.getById(storeId, userId, lang)
	// 	return this.prisma.store.update({
	// 		where: {
	// 			id: storeId,
	// 			ownerId: userId
	// 		},
	// 		data: {
	// 			title: dto.title,
	// 			description: dto.description,
	// 			ownerId: dto.ownerId,
	// 			staffs: {
	// 				createMany: {
	// 					data: (dto.staffIds ?? []).map(userId => ({
	// 						userId,
	// 						storeId
	// 					})),
	// 					skipDuplicates: true
	// 				}
	// 			}
	// 		}
	// 	})
	// }

	// async removeStaff(
	// 	storeId: string,
	// 	userId: string,
	// 	dto: RemoveStoreStaffDto,
	// 	lang: string
	// ) {
	// 	await this.getById(storeId, userId, lang)
	// 	return this.prisma.storeStaff.deleteMany({
	// 		where: {
	// 			storeId,
	// 			userId: { in: dto.userIds }
	// 		}
	// 	})
	// }

	// async delete(storeId: string, ownerId: string, lang: string) {
	// 	await this.getById(storeId, ownerId, lang)
	// 	return this.prisma.store.delete({
	// 		where: { id: storeId, ownerId }
	// 	})
	// }

	// private async generateUniqueSlug(title: string) {
	// 	let slug = createSlug(title)
	// 	let counter = 1

	// 	while (await this.prisma.store.findUnique({ where: { slug } })) {
	// 		slug = `${createSlug(title)}_${counter++}`
	// 	}

	// 	return slug
	// }
}
