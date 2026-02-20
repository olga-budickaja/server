import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Put
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'

import {
	CreateExchangeRateDto,
	UpdateExchangeRateDto
} from './dto/exchange-rate-create.dto'
import { ExchangeRateService } from './exchange-rate.service'

@Controller('exchange-rates')
export class ExchangeRateController {
	constructor(private readonly service: ExchangeRateService) {}

	@Get()
	async getAll() {
		return this.service.getAll()
	}

	@Get(':id')
	async getById(@Param('id') id: string) {
		return this.service.getById(id)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(@Body() dto: CreateExchangeRateDto) {
		return this.service.create(dto)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(@Param('id') id: string, @Body() dto: UpdateExchangeRateDto) {
		return this.service.update(id, dto)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string) {
		return this.service.delete(id)
	}
}
