import { Injectable, NotFoundException } from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'

import { ProductGroupDto } from './dto/product-group.dto'

@Injectable()
export class ProductGroupService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async getByStoreId(storeId: string, lang: string, page = 1, limit = 10) {
		await this.storeService.validateStore(storeId, lang)
		const skip = (page - 1) * limit
		const data = await this.prisma.productGroup.findMany({
			where: { storeId },
			include: {
				products: {
					include: {
						productVariants: true,
						attributes: true,
						translations: {
							where: { language: mapLanguage(lang) },
							select: { title: true }
						}
					}
				}
			},
			skip,
			take: limit,
			orderBy: { createdAt: 'desc' }
		})

		const total = await this.prisma.productGroup.count({
			where: { storeId }
		})

		return {
			data,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	async getById(id: string, storeId: string, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

		const group = await this.prisma.productGroup.findUnique({
			where: {
				id
			},
			include: {
				products: {
					select: {
						id: true,
						translations: {
							where: { language: mapLanguage(lang) },
							select: { title: true }
						}
					}
				}
			}
		})

		if (!group) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}
		return group
	}

	async getByProductId(
		storeId: string,
		productId: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStore(storeId, lang)

		const groups = await this.prisma.productGroup.findMany({
			where: {
				products: { some: { id: productId } }
			},
			include: {
				products: {
					select: {
						id: true,
						translations: {
							where: { language: mapLanguage(lang) },
							select: { title: true }
						}
					}
				}
			}
		})

		if (!groups) {
			throw new NotFoundException(
				this.messageService.notFound('product', lang)
			)
		}

		return groups
	}

	async create(
		storeId: string,
		userId: string,
		dto: ProductGroupDto,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

		return this.prisma.productGroup.create({
			data: {
				storeId,
				products: {
					connect: dto.ids.map(productId => ({ id: productId }))
				}
			}
		})
	}

	async update(
		id: string,
		storeId: string,
		dto: ProductGroupDto,
		lang: string = 'en'
	) {
		await this.getById(id, storeId, lang)

		return this.prisma.productGroup.update({
			where: { id },
			data: {
				products: {
					set: dto.ids.map(productId => ({ id: productId }))
				}
			}
		})
	}

	async delete(storeId: string, id: string, lang: string = 'en') {
		await this.getById(id, storeId, lang)
		return this.prisma.productGroup.delete({ where: { id } })
	}
}
