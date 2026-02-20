import { Injectable, NotFoundException } from '@nestjs/common'
import { MediaType, MicrodataType, VideoType } from '@prisma/client'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { CloudinaryService } from 'src/library/cloudinary/cloudinary.service'

import { UploadMediaDto } from './dto/upload-media.dto'

@Injectable()
export class MediaService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly cloudinary: CloudinaryService,
		private readonly messageService: MessagesService
	) {}

	async uploadOne(file: Express.Multer.File, dto: UploadMediaDto) {
		try {
			const {
				objectId,
				objectType,
				type,
				order,
				videoType,
				microdataType,
				width,
				height,
				duration,
				translations
			} = dto

			const key = `${objectType}/${objectId}/${Date.now()}`
			const result = await this.cloudinary.upload(
				file.buffer,
				key,
				file.mimetype
			)

			return this.prisma.media.create({
				data: {
					objectId,
					objectType,
					publicId: result.public_id,
					url: result.secure_url,
					kind: file.mimetype.startsWith('video') ? 'VIDEO' : 'IMAGE',
					type: type ?? MediaType.GALLERY,
					order: order ?? null,
					videoType: file.mimetype.startsWith('video')
						? (videoType ?? VideoType.LOCAL)
						: null,

					microdata: {
						create: {
							type: microdataType ?? MicrodataType.OPEN_GRAPH,
							width: width ?? null,
							height: height ?? null,
							duration: duration ?? null
						}
					},

					translations: translations
						? {
								create: translations.map(t => ({
									language: t.language,
									altText: t.altText
								}))
							}
						: undefined
				},
				include: {
					microdata: true,
					translations: true
				}
			})
		} catch (error) {
			console.error('UPLOAD ERROR:', error)
			throw error
		}
	}

	async uploadMany(files: Express.Multer.File[], dto: UploadMediaDto) {
		const uploads = files.map(file => this.uploadOne(file, dto))

		return Promise.all(uploads)
	}

	async replace(
		mediaId: string,
		file: Express.Multer.File,
		dto?: Partial<UploadMediaDto>,
		lang: string = 'en'
	) {
		const oldMedia = await this.prisma.media.findUnique({
			where: { id: mediaId },
			include: { microdata: true, translations: true }
		})

		if (!oldMedia) {
			const message = this.messageService.uploadError('media', lang)
			throw new NotFoundException(message)
		}

		await this.cloudinary.remove(oldMedia.publicId)

		const key = `${oldMedia.objectType}/${oldMedia.objectId}/${Date.now()}`
		const result = await this.cloudinary.upload(
			file.buffer,
			key,
			file.mimetype
		)

		const microdataId = oldMedia.microdata[0]?.id

		return this.prisma.media.update({
			where: { id: mediaId },
			data: {
				publicId: result.public_id,
				url: result.secure_url,
				kind: file.mimetype.startsWith('video') ? 'VIDEO' : 'IMAGE',
				type: dto?.type ?? oldMedia.type,
				order: dto?.order ?? oldMedia.order,
				videoType: file.mimetype.startsWith('video')
					? (dto?.videoType ?? oldMedia.videoType)
					: null,

				microdata: dto
					? microdataId
						? {
								update: {
									where: { id: microdataId },
									data: {
										type:
											dto.microdataType ??
											oldMedia.microdata[0]?.type,
										width:
											dto.width ??
											oldMedia.microdata[0]?.width,
										height:
											dto.height ??
											oldMedia.microdata[0]?.height,
										duration:
											dto.duration ??
											oldMedia.microdata[0]?.duration
									}
								}
							}
						: {
								create: {
									type:
										dto.microdataType ??
										MicrodataType.OPEN_GRAPH,
									width: dto.width ?? null,
									height: dto.height ?? null,
									duration: dto.duration ?? null
								}
							}
					: undefined,

				translations: dto?.translations
					? {
							deleteMany: {},
							create: dto.translations.map(t => ({
								language: t.language,
								altText: t.altText
							}))
						}
					: undefined
			},
			include: {
				microdata: true,
				translations: true
			}
		})
	}

	async delete(mediaId: string, lang: string = 'en') {
		const media = await this.prisma.media.findUnique({
			where: { id: mediaId }
		})

		if (!media) {
			const message = this.messageService.uploadError('media', lang)
			throw new NotFoundException(message)
		}

		await this.cloudinary.remove(media.publicId)

		return this.prisma.media.delete({
			where: { id: mediaId }
		})
	}
}
