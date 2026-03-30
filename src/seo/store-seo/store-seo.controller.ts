import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Post,
	Req,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { SeoDto } from '../dto/seo.dto'
import { StoreSeoService } from './store-seo.service'

@Controller(':storeSlug/store-seo')
export class StoreSeoController {
	constructor(private readonly storeSeoService: StoreSeoService) {}

	@UsePipes(new ValidationPipe())
	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@HttpCode(HttpStatus.CREATED)
	async create(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@Body() dto: SeoDto,
		@Lang() lang: string
	) {
		return this.storeSeoService.create(req.storeId, userId, dto, lang)
	}
}
