import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'

import { SeoDto } from '../dto/seo.dto'

@Injectable()
export class CategorySeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getByCategoryId(categoryId: string, lang: string = 'en') {
		return this.prisma.categorySeo.findMany({
			where: { categoryId, language: mapLanguage(lang) }
		})
	}

	async getById(id: string, lang: string = 'en') {
		const seo = await this.prisma.categorySeo.findUnique({
			where: {
				id
			}
		})

		if (!seo) {
			throw new NotFoundException(
				this.messageService.notFound('seo', lang)
			)
		}

		return seo
	}

	async create(categoryId: string, dto: SeoDto, lang: string = 'en') {
		const exists = await this.prisma.categorySeo.findFirst({
			where: { categoryId, language: dto.language }
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('seo', lang)
			)
		}

		return this.prisma.categorySeo.create({
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined,
				categoryId
			}
		})
	}

	async update(id: string, dto: SeoDto, lang: string = 'en') {
		await this.getById(id, lang)

		return this.prisma.categorySeo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(id: string, lang: string = 'en') {
		await this.getById(id, lang)
		return this.prisma.categorySeo.delete({ where: { id } })
	}
}
