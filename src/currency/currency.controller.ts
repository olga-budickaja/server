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
import { EnumCurrencyCode } from 'src/generated/prisma/enums'
import { Lang } from 'src/languages/decorators/lang.decorator'

import { CurrencyService } from './currency.service'
import { CreateCurrencyDto, UpdateCurrencyDto } from './dto/create-currency.dto'

@Controller('currencies')
export class CurrencyController {
	constructor(private readonly currencyService: CurrencyService) {}

	@Get()
	async getAll() {
		return this.currencyService.getAll()
	}

	@Get(':code')
	async getByCode(@Param('code') code: EnumCurrencyCode) {
		return this.currencyService.getByCode(code)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(@Body() dto: CreateCurrencyDto) {
		return this.currencyService.create(dto)
	}

	@UsePipes(new ValidationPipe({ transform: true }))
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() dto: UpdateCurrencyDto,
		@Lang() lang: string
	) {
		return this.currencyService.update(id, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id') id: string) {
		return this.currencyService.delete(id)
	}
}
