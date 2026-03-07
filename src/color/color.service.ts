import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'

import { ColorDto } from './dto/color.dto'

@Injectable()
export class ColorService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getByStoreId(storeId: string, lang: string, page = 1, limit = 10) {
		await this.validateStore(storeId, lang)
		const skip = (page - 1) * limit
		const colors = await this.prisma.color.findMany({
			where: { storeId },
			include: {
				products: true
			},
			skip,
			take: limit,
			orderBy: { createdAt: 'desc' }
		})

		const colorIds = colors.map(s => s.id)

		const media = await this.prisma.media.findFirst({
			where: {
				objectId: { in: colorIds },
				objectType: 'COLOR'
			}
		})

		const colorsWithPreview = colors.map(color => ({
			...color,
			preview: media ?? null
		}))

		const total = await this.prisma.color.count({
			where: { storeId }
		})

		return {
			data: colorsWithPreview,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	async getById(id: string, lang: string = 'en') {
		const color = await this.prisma.color.findUnique({
			where: {
				id
			}
		})

		if (!color) {
			throw new NotFoundException(
				this.messageService.notFound('color', lang)
			)
		}

		const media = await this.prisma.media.findFirst({
			where: {
				objectId: color.id,
				objectType: 'COLOR'
			}
		})

		return { ...color, media }
	}

	async create(storeId: string, dto: ColorDto, lang: string = 'en') {
		await this.validateStore(storeId, lang)
		const exists = await this.prisma.color.findFirst({
			where: {
				value: dto.value
			}
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('color', lang)
			)
		}

		return this.prisma.color.create({
			data: { ...dto, storeId }
		})
	}

	async update(id: string, dto: ColorDto, lang: string = 'en') {
		await this.getById(id, lang)

		return this.prisma.color.update({
			where: { id },
			data: dto
		})
	}

	async delete(id: string, lang: string = 'en') {
		await this.getById(id, lang)
		return this.prisma.color.delete({ where: { id } })
	}

	private async validateStore(storeId: string, lang: string) {
		const store = await this.prisma.store.findUnique({
			where: { id: storeId }
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}
	}
}
