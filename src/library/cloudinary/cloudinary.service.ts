import { BadRequestException, Inject, Injectable } from '@nestjs/common'
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary'
import { MessagesService } from 'src/languages/messages/messages.service'
import { Readable } from 'stream'

@Injectable()
export class CloudinaryService {
	constructor(
		@Inject('CLOUDINARY')
		private readonly cloudinaryInstance: typeof cloudinary,
		private readonly messageService: MessagesService
	) {}

	public async upload(
		buffer: Buffer,
		key: string,
		mimetype: string,
		lang: string = 'en'
	): Promise<UploadApiResponse> {
		const { folder } = this.parseKey(key)

		return new Promise((resolve, reject) => {
			const upload = this.cloudinaryInstance.uploader.upload_stream(
				{
					public_id: key,
					resource_type: mimetype.startsWith('video')
						? 'video'
						: 'image',
					folder
				},
				(error, result) => {
					if (error) {
						const message = this.messageService.uploadError(
							'no-upload',
							lang
						)
						console.error('Cloudinary upload failed:', error)
						return reject(new BadRequestException(message))
					}
					if (!result) {
						const message = this.messageService.uploadError(
							'empty-result',
							lang
						)
						return reject(new BadRequestException(message))
					}
					resolve(result)
				}
			)

			Readable.from(buffer).pipe(upload)
		})
	}

	public async remove(publicId: string, lang: string = 'en'): Promise<void> {
		try {
			await this.cloudinaryInstance.uploader.destroy(publicId)
		} catch (error) {
			const message = this.messageService.uploadError('no-remove', lang)
			console.error('Cloudinary delete failed:', error)
			throw new BadRequestException(message)
		}
	}

	private parseKey(key: string) {
		const parts = key.split('/')
		const file = parts.pop()!
		const folder = parts.join('/')

		return { folder, file }
	}
}
