import {
	BadRequestException,
	Controller,
	Post,
	Req,
	UploadedFile,
	UseInterceptors
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { uploadOptions } from 'src/core/config/upload.config'
import { Lang } from 'src/languages/decorators/lang.decorator'
import type { StoreRequest } from 'src/store/types/request-store.type'
import { CurrentUser } from 'src/user/decorators/user.decorator'

import { ProductImportService } from './product-import.service'

@Controller(':storeSlug/product-import')
export class ProductImportController {
	constructor(private readonly productImportService: ProductImportService) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post()
	@UseInterceptors(FileInterceptor('file', uploadOptions))
	async import(
		@Req() req: StoreRequest,
		@CurrentUser('id') userId: string,
		@UploadedFile() file: Express.Multer.File,
		@Lang() lang: string
	) {
		if (!file) throw new BadRequestException('File is required')

		const media = await this.productImportService.importFromExcel(
			file.buffer,
			req.storeId,
			userId,
			lang
		)

		return media
	}
}
