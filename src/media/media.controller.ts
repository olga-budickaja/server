import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Param,
	Patch,
	Post,
	UploadedFile,
	UploadedFiles,
	UseInterceptors
} from '@nestjs/common'
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Roles } from 'src/auth/decorators/role.decorstor'
import { uploadOptions } from 'src/core/config/upload.config'
import { Lang } from 'src/languages/decorators/lang.decorator'
import { CloudinaryService } from 'src/libs/cloudinary/cloudinary.service'

import { ReorderMediaDto } from './dto/reorder-media.dto'
import { UploadMediaDto } from './dto/upload-media.dto'
import { MediaService } from './media.service'

@Controller('media')
export class MediaController {
	constructor(
		private readonly mediaService: MediaService,
		private readonly cloudinary: CloudinaryService
	) {}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post('upload')
	@UseInterceptors(FileInterceptor('file', uploadOptions))
	async uploadOne(
		@UploadedFile() file: Express.Multer.File,
		@Body() dto: UploadMediaDto,
		@Lang() lang: string
	) {
		if (!file) throw new BadRequestException('File is required')

		const media = await this.mediaService.uploadFile(file, dto, lang)

		return media
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post('upload-many')
	@UseInterceptors(FilesInterceptor('files', 10, uploadOptions))
	async uploadMany(
		@UploadedFiles() files: Express.Multer.File[],
		@Body() dto: UploadMediaDto,
		@Lang() lang: string
	) {
		return this.mediaService.uploadMany(files, dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':id/replace')
	@UseInterceptors(FileInterceptor('file', uploadOptions))
	async replace(
		@Param('id') id: string,
		@UploadedFile() file: Express.Multer.File
	) {
		return this.mediaService.replace(id, file)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch('reorder')
	async reorder(@Body() dto: ReorderMediaDto, @Lang() lang: string) {
		return this.mediaService.reorder(dto, lang)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	async delete(@Param('id') id: string) {
		return this.mediaService.delete(id)
	}
}
