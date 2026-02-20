import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { MediaKind, MediaType, MicrodataType, VideoType } from '@prisma/client'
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

	async uploadFile(file: Express.Multer.File, dto: UploadMediaDto) {
		const {
			objectId,
			objectType,
			type,
			order,
			microdataType,
			width,
			height,
			duration,
			translations
		} = dto
		if (!file) throw new BadRequestException("Файл обов'язковий")
		if (!objectId) throw new BadRequestException("objectId обов'язковий")

		const { secure_url, public_id, kind } = await this.uploadToCloudinary(
			file,
			`uploads/${dto.objectType}`
		)

		const mediaData = {
			objectId,
			objectType,
			url: secure_url,
			publicId: public_id,
			kind,
			type: type ?? MediaType.GALLERY,
			order: order ?? 1,
			videoType: kind === MediaKind.VIDEO ? VideoType.LOCAL : null,
			microdata: {
				create: {
					type: microdataType ?? MicrodataType.OPEN_GRAPH,
					width: width ?? null,
					height: height ?? null,
					duration: duration ?? null
				}
			},
			translations: translations?.length
				? {
						create: translations.map(t => ({
							language: t.language,
							altText: t.altText
						}))
					}
				: undefined
		}

		try {
			return await this.prisma.media.create({
				data: mediaData,
				include: { microdata: true, translations: true }
			})
		} catch (e) {
			console.error('PRISMA ERROR:', e)
			throw e
		}
	}

	async uploadMany(files: Express.Multer.File[], dto: UploadMediaDto) {
		const uploads = files.map(file => this.uploadFile(file, dto))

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

		const folder = `uploads/${oldMedia.objectType}`

		const filename = `${Date.now()}`

		const result = await this.cloudinary.uploadFile(
			file.buffer,
			filename,
			file.mimetype,
			folder
		)

		const microdataId = oldMedia.microdata[0]?.id

		const kind = file.mimetype.startsWith('video')
			? MediaKind.VIDEO
			: MediaKind.IMAGE

		return this.prisma.media.update({
			where: { id: mediaId },
			data: {
				publicId: result.public_id,
				url: result.secure_url,
				kind: file.mimetype.startsWith('video') ? 'VIDEO' : 'IMAGE',
				type: dto?.type ?? oldMedia.type,
				order: dto?.order ? Number(dto?.order) : oldMedia.order,
				videoType: kind === MediaKind.VIDEO ? VideoType.LOCAL : null,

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
									width: dto?.width
										? Number(dto.width)
										: null,
									height: dto?.height
										? Number(dto.height)
										: null,
									duration: dto?.duration
										? Number(dto.duration)
										: null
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

	private async uploadToCloudinary(
		file: Express.Multer.File,
		folder: string
	) {
		const filename = `${Date.now()}`
		const result = await this.cloudinary.uploadFile(
			file.buffer,
			filename,
			file.mimetype,
			folder
		)

		const kind = file.mimetype.startsWith('video')
			? MediaKind.VIDEO
			: MediaKind.IMAGE

		return { ...result, kind }
	}
}
