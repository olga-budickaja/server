import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import {
	CreateExchangeRateDto,
	UpdateExchangeRateDto
} from './dto/exchange-rate-create.dto'

@Injectable()
export class ExchangeRateService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getAll() {
		return this.prisma.exchangeRate.findMany({
			include: {
				baseCurrency: true,
				targetCurrency: true
			},
			orderBy: { createdAt: 'desc' }
		})
	}

	async getById(id: string, lang: string = 'en') {
		const rate = await this.prisma.exchangeRate.findUnique({
			where: { id },
			include: {
				baseCurrency: true,
				targetCurrency: true
			}
		})

		if (!rate)
			throw new NotFoundException(
				this.messageService.notFound('exchange-rate', lang)
			)
		return rate
	}

	async create(dto: CreateExchangeRateDto, lang: string = 'en') {
		const exists = await this.prisma.exchangeRate.findFirst({
			where: {
				baseCurrencyId: dto.baseCurrencyId,
				targetCurrencyId: dto.targetCurrencyId
			}
		})

		if (exists) {
			throw new ConflictException(
				this.messageService.alreadyExists('exchange-rate', lang)
			)
		}

		return this.prisma.exchangeRate.create({
			data: dto
		})
	}

	async update(id: string, dto: UpdateExchangeRateDto, lang: string = 'en') {
		await this.getById(id, lang)

		return this.prisma.exchangeRate.update({
			where: { id },
			data: dto
		})
	}

	async delete(id: string, lang: string = 'en') {
		await this.getById(id, lang)
		return this.prisma.exchangeRate.delete({ where: { id } })
	}
}
