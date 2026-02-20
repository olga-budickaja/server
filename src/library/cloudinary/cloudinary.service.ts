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

	async uploadFile(
		buffer: Buffer,
		publicId: string,
		mimetype: string,
		folder?: string
	): Promise<UploadApiResponse> {
		return new Promise((resolve, reject) => {
			try {
				const upload = this.cloudinaryInstance.uploader.upload_stream(
					{
						public_id: publicId,
						folder: folder,
						resource_type: mimetype.startsWith('video')
							? 'video'
							: 'image'
					},
					(error, result) => {
						if (error) {
							console.error('Cloudinary upload error:', error)
							return reject(
								new BadRequestException(
									'Помилка завантаження файлу'
								)
							)
						}
						if (!result) {
							return reject(
								new BadRequestException(
									'Cloudinary повернув порожній результат'
								)
							)
						}
						resolve(result)
					}
				)

				Readable.from(buffer)
					.on('error', err => {
						console.error('Stream error:', err)
						reject(new BadRequestException('Помилка обробки файлу'))
					})
					.pipe(upload)
			} catch (err) {
				console.error('Unexpected upload error:', err)
				reject(new BadRequestException('Невідома помилка завантаження'))
			}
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
