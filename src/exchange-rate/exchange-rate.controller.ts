import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Put,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'

import {
	CreateExchangeRateDto,
	UpdateExchangeRateDto
} from './dto/exchange-rate-create.dto'
import { ExchangeRateService } from './exchange-rate.service'

@Controller('exchange-rates')
export class ExchangeRateController {
	constructor(private readonly service: ExchangeRateService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Get()
	async getAll() {
		return this.service.getAll()
	}

	@Get(':id')
	async getById(@Param('id') id: string, @Lang() lang: string) {
		return this.service.getById(id, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(@Body() dto: CreateExchangeRateDto, @Lang() lang: string) {
		return this.service.create(dto, lang)
	}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() dto: UpdateExchangeRateDto,
		@Lang() lang: string
	) {
		return this.service.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string, @Lang() lang: string) {
		return this.service.delete(id, lang)
	}
}
