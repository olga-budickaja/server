import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'

import { ColorDto } from './dto/color.dto'

@Injectable()
export class ColorService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async getByStoreId(storeId: string, lang: string, page = 1, limit = 10) {
		await this.storeService.validateStore(storeId, lang)
		const skip = (page - 1) * limit

		const [colors, total] = await Promise.all([
			this.prisma.color.findMany({
				where: { storeId },
				skip,
				take: limit,
				orderBy: { createdAt: 'desc' }
			}),
			this.prisma.color.count({ where: { storeId } })
		])

		const colorIds = colors.map(s => s.id)

		const mediaList = await this.prisma.media.findMany({
			where: {
				objectId: { in: colorIds },
				objectType: 'COLOR'
			}
		})

		const mediaMap = new Map(mediaList.map(m => [m.objectId, m]))

		const colorsWithPreview = colors.map(color => ({
			...color,
			preview: mediaMap.get(color.id) ?? null
		}))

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

	async getById(
		storeId: string,
		userId: string,
		id: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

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

	async create(
		storeId: string,
		userId: string,
		dto: ColorDto,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)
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

	async update(
		storeId: string,
		userId: string,
		id: string,
		dto: ColorDto,
		lang: string = 'en'
	) {
		await this.getById(storeId, userId, id, lang)

		return this.prisma.color.update({
			where: { id },
			data: dto
		})
	}

	async delete(
		storeId: string,
		userId: string,
		id: string,
		lang: string = 'en'
	) {
		await this.getById(storeId, userId, id, lang)
		return this.prisma.color.delete({ where: { id } })
	}
}
