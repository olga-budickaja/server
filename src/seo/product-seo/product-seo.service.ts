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
export class ProductSeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getByProductId(productId: string, lang: string = 'en') {
		return this.prisma.productSeo.findMany({
			where: { productId, language: mapLanguage(lang) }
		})
	}

	async getById(id: string, lang: string = 'en') {
		const seo = await this.prisma.productSeo.findUnique({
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

	async create(productId: string, dto: SeoDto, lang: string = 'en') {
		const exists = await this.prisma.productSeo.findFirst({
			where: { productId, language: dto.language }
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('seo', lang)
			)
		}

		return this.prisma.productSeo.create({
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined,
				productId
			}
		})
	}

	async update(id: string, dto: SeoDto, lang: string = 'en') {
		await this.getById(id, lang)

		return this.prisma.productSeo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(id: string, lang: string = 'en') {
		await this.getById(id, lang)
		return this.prisma.productSeo.delete({ where: { id } })
	}
}
