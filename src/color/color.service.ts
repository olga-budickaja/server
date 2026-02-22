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

	async getByStoreId(storeId: string) {
		return this.prisma.color.findMany({
			where: { storeId }
		})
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

		return color
	}

	async create(storeId: string, dto: ColorDto, lang: string = 'en') {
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
}
