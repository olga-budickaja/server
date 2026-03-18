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
export class StoreSeoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly storeService: StoreService
	) {}

	async getByStoreId(storeId: string, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

		return this.prisma.storeSeo.findMany({
			where: { storeId, language: mapLanguage(lang) }
		})
	}

	async getById(storeId: string, id: string, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

		const seo = await this.prisma.storeSeo.findUnique({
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

	async create(storeId: string, dto: SeoDto, lang: string = 'en') {
		await this.storeService.validateStore(storeId, lang)

		const exists = await this.prisma.storeSeo.findFirst({
			where: { storeId, language: dto.language }
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('seo', lang)
			)
		}

		return this.prisma.storeSeo.create({
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined,
				storeId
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

		return this.prisma.storeSeo.update({
			where: { id },
			data: {
				...dto,
				jsonLd: dto.jsonLd ? { ...dto.jsonLd } : undefined
			}
		})
	}

	async delete(storeId: string, id: string, lang: string = 'en') {
		await this.getById(storeId, id, lang)
		return this.prisma.storeSeo.delete({ where: { id } })
	}
}
