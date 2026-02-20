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
import { uploadOptions } from 'src/config/upload.config'
import { CloudinaryService } from 'src/library/cloudinary/cloudinary.service'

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
		@Body() dto: UploadMediaDto
	) {
		if (!file) throw new BadRequestException('File is required')

		const media = await this.mediaService.uploadFile(file, dto)

		return media
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Post('upload-many')
	@UseInterceptors(FilesInterceptor('files', 10, uploadOptions))
	uploadMany(
		@UploadedFiles() files: Express.Multer.File[],
		@Body() dto: UploadMediaDto
	) {
		return this.mediaService.uploadMany(files, dto)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Patch(':id/replace')
	@UseInterceptors(FileInterceptor('file', uploadOptions))
	replace(
		@Param('id') id: string,
		@UploadedFile() file: Express.Multer.File
	) {
		return this.mediaService.replace(id, file)
	}

	@Auth()
	@Roles('ADMIN', 'CONTENT_MANAGER')
	@Delete(':id')
	delete(@Param('id') id: string) {
		return this.mediaService.delete(id)
	}
}
