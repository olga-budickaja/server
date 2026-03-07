import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import {
	CreateProductSizeDto,
	UpdateProductSizeDto
} from './dto/create-product-size.dyo'
import { ReorderProductSizeDto } from './dto/reorder.dto'

@Injectable()
export class ProductSizeService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getAll(
		storeId: string,
		userId: string,
		lang: string,
		page = 1,
		limit = 10
	) {
		const skip = (page - 1) * limit

		await this.validateStore(storeId, userId, lang)

		const data = await this.prisma.productSize.findMany({
			where: {
				productVariants: {
					some: { product: { storeId } }
				}
			},
			skip,
			take: limit,
			orderBy: { order: 'desc' }
		})

		const total = await this.prisma.productSize.count()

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

	async getByProductId(
		storeId: string,
		userId: string,
		productId: string,
		lang: string
	) {
		await this.validateStore(storeId, userId, lang)
		const sizes = await this.prisma.productSize.findMany({
			where: { productVariants: { some: { productId } } },
			include: {
				productVariants: {
					select: { productId: true }
				}
			},
			orderBy: { order: 'desc' }
		})

		return sizes
	}

	async getById(id: string, lang: string = 'en') {
		const color = await this.prisma.productSize.findUnique({
			where: {
				id
			}
		})

		if (!color) {
			throw new NotFoundException(
				this.messageService.notFound('size', lang)
			)
		}

		return color
	}

	async create(
		storeId: string,
		userId: string,
		dto: CreateProductSizeDto,
		lang: string = 'en'
	) {
		await this.validateStore(storeId, userId, lang)
		const exists = await this.prisma.productSize.findFirst({
			where: {
				name: dto.name
			}
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('size', lang)
			)
		}

		return this.prisma.productSize.create({
			data: { ...dto }
		})
	}

	async update(
		sizeId: string,
		storeId: string,
		userId: string,
		dto: UpdateProductSizeDto,
		lang: string = 'en'
	) {
		await this.validateStore(storeId, userId, lang)
		await this.getById(sizeId, lang)

		return this.prisma.color.update({
			where: { id: sizeId },
			data: dto
		})
	}

	async reorder(
		storeId: string,
		userId: string,
		dto: ReorderProductSizeDto,
		lang: string = 'en'
	) {
		const { ids } = dto
		await this.validateStore(storeId, userId, lang)
		return this.prisma.$transaction(async tx => {
			const count = await tx.productSize.count({
				where: {
					productVariants: {
						some: { product: { storeId } }
					},
					id: { in: ids }
				}
			})

			if (count !== ids.length) {
				const message = this.messageService.notFound(
					'invalid-list',
					lang
				)
				throw new NotFoundException(message)
			}

			for (let i = 0; i < ids.length; i++) {
				await tx.productSize.update({
					where: { id: ids[i] },
					data: { order: i + 1 }
				})
			}
		})
	}

	async delete(
		storeId: string,
		userId: string,
		sizeId: string,
		lang: string = 'en'
	) {
		await this.validateStore(storeId, userId, lang)
		await this.getById(sizeId, lang)
		return this.prisma.productSize.delete({ where: { id: sizeId } })
	}

	private async validateStore(storeId: string, userId: string, lang: string) {
		const store = await this.prisma.store.findFirst({
			where: {
				id: storeId,
				OR: [
					{
						staffs: {
							some: { userId: userId }
						}
					},
					{
						ownerId: userId
					}
				]
			}
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}
	}
}
