import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import type { Currency } from 'src/generated/prisma/client'
import { EnumCurrencyCode } from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import { CreateCurrencyDto, UpdateCurrencyDto } from './dto/create-currency.dto'

@Injectable()
export class CurrencyService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getAll() {
		return await this.prisma.currency.findMany()
	}

	async getByCode(code: EnumCurrencyCode, lang: string = 'en') {
		const currency = await this.prisma.currency.findUnique({
			where: {
				code
			}
		})

		if (!currency) {
			const message = this.messageService.notFound('currency', lang)

			throw new NotFoundException(message)
		}

		return currency
	}

	async create(
		dto: CreateCurrencyDto,
		lang: string = 'en'
	): Promise<Currency> {
		const existing = await this.prisma.currency.findUnique({
			where: { code: dto.code }
		})
		if (existing) {
			const message = this.messageService.alreadyExists('currency', lang)
			throw new BadRequestException(message)
		}

		return await this.prisma.currency.create({
			data: {
				code: dto.code,
				symbol: dto.symbol,
				isBase: dto.isBase ?? false
			}
		})
	}

	async update(
		id: string,
		dto: UpdateCurrencyDto,
		lang: string = 'en'
	): Promise<Currency> {
		const currency = await this.prisma.currency.findUnique({
			where: { id }
		})
		if (!currency) {
			const message = this.messageService.notFound('currency', lang)
			throw new NotFoundException(message)
		}

		if (dto?.code && dto.code !== currency.code) {
			const exists = await this.prisma.currency.findUnique({
				where: { code: dto.code }
			})
			if (exists) {
				const message = this.messageService.alreadyExists(
					'currency',
					lang
				)
				throw new BadRequestException(message)
			}
		}

		return await this.prisma.currency.update({
			where: { id },
			data: {
				code: dto.code ?? currency.code,
				symbol: dto.symbol ?? currency.symbol,
				isBase: dto.isBase ?? currency.isBase
			}
		})
	}

	async delete(id: string, lang: string = 'en'): Promise<boolean> {
		const currency = await this.prisma.currency.findUnique({
			where: { id }
		})
		if (!currency) {
			const message = this.messageService.notFound('currency', lang)
			throw new NotFoundException(message)
		}

		await this.prisma.currency.delete({ where: { id } })

		return true
	}
}
