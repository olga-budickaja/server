import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'

import { SeoDto } from '../dto/seo.dto'

@Injectable()
export class CategorySeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async getByCategoryId(
		storeId: string,
		categoryId: string,
		lang: string = 'en'
	) {
		await this.storeService.validateStore(storeId, lang)

		return this.prisma.categorySeo.findMany({
			where: { categoryId, language: mapLanguage(lang) }
		})
	}

	async getById(storeId: string, id: string, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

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

	async create(
		storeId: string,
		userId: string,
		categoryId: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		await this.storeService.validateStoreByCreateEdit(storeId, userId, lang)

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

	async update(
		storeId: string,
		id: string,
		dto: SeoDto,
		lang: string = 'en'
	) {
		await this.getById(storeId, id, lang)

		return this.prisma.categorySeo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(storeId: string, id: string, lang: string = 'en') {
		await this.getById(storeId, id, lang)
		return this.prisma.categorySeo.delete({ where: { id } })
	}
}
