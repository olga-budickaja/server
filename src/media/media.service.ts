import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { Prisma } from 'src/generated/prisma/client'
import {
	MediaKind,
	MediaType,
	MicrodataType,
	ObjectType,
	VideoType
} from 'src/generated/prisma/enums'
import { MessagesService } from 'src/languages/messages/messages.service'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { CloudinaryService } from 'src/libs/cloudinary/cloudinary.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import { GetMediaDto } from './dto/get-media.dto'
import { ReorderMediaDto } from './dto/reorder-media.dto'
import { UploadMediaDto } from './dto/upload-media.dto'
import { MediaSearchResult } from './types/media-search-result.type'
import { buildScoreMap } from './utils/build-scope-maps.util'
import { mapToSlugEntityType } from './utils/type-map.util'

@Injectable()
export class MediaService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly cloudinary: CloudinaryService,
		private readonly messageService: MessagesService
	) {}

	async getAllMedia(storeId: string, dto: GetMediaDto) {
		const { searchTerm } = dto

		if (searchTerm) {
			return this.getAllMediaAdvanced(storeId, dto)
		}

		return this.getAllMediaSimple(storeId, dto)
	}

	async findById(mediaId: string, lang: string) {
		const media = await this.prisma.media.findUnique({
			where: { id: mediaId }
		})

		if (!media) {
			const message = this.messageService.uploadError('no-media', lang)
			throw new NotFoundException(message)
		}

		return media
	}

	async findByObjectId(objectId: string) {
		const medias = await this.prisma.media.findMany({
			where: { id: objectId }
		})

		return medias
	}

	async uploadFile(
		file: Express.Multer.File,
		dto: UploadMediaDto,
		lang: string = 'en'
	) {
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
		if (!file) {
			const message = this.messageService.uploadError(
				'file-required',
				lang
			)
			throw new BadRequestException(message)
		}

		if (!objectId) {
			const message = this.messageService.uploadError(
				'object-id-required',
				lang
			)
			throw new BadRequestException(message)
		}

		const { secure_url, public_id, kind } = await this.uploadToCloudinary(
			file,
			`${dto.objectType}`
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
							language: mapLanguage(lang),
							altText: t.altText
						}))
					}
				: undefined
		}

		try {
			if (public_id) {
				return await this.prisma.media.create({
					data: mediaData,
					include: { microdata: true, translations: true }
				})
			} else {
				const message = this.messageService.uploadError(
					'no-upload',
					lang
				)
				throw new ConflictException(message)
			}
		} catch (e) {
			console.error('PRISMA ERROR:', e)
			throw e
		}
	}

	async uploadMany(
		files: Express.Multer.File[],
		dto: UploadMediaDto,
		lang: string = 'en'
	) {
		const uploads = files.map(file => this.uploadFile(file, dto, lang))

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

		const folder = `${oldMedia.objectType}`

		const result = await this.uploadToCloudinary(file, folder)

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
				order: dto?.order ?? 1,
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
									width:
										dto?.width ??
										oldMedia.microdata[0]?.width,
									height:
										dto?.height ??
										oldMedia.microdata[0]?.height,
									duration:
										dto?.duration ??
										oldMedia.microdata[0]?.duration
								}
							}
					: undefined,

				translations: dto?.translations
					? {
							deleteMany: {},
							create: dto.translations.map(t => ({
								language: mapLanguage(lang),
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
		const media = await this.findById(mediaId, lang)
		await this.cloudinary.remove(media.publicId)

		return this.prisma.media.delete({
			where: { id: mediaId }
		})
	}

	async deleteByObjectId(objectId: string) {
		const media = await this.prisma.media.findMany({
			where: { objectId }
		})

		if (media) {
			await Promise.all(
				media.map(m => this.cloudinary.remove(m.publicId))
			)

			await this.prisma.media.deleteMany({
				where: { objectId }
			})

			return { deleted: media.length }
		} else {
			return
		}
	}

	async reorder(dto: ReorderMediaDto, lang: string = 'en') {
		const { ids, objectId } = dto
		return this.prisma.$transaction(async tx => {
			const count = await tx.media.count({
				where: {
					objectId,
					id: { in: ids }
				}
			})

			if (count !== ids.length) {
				const message = this.messageService.uploadError(
					'invalid-list',
					lang
				)
				throw new NotFoundException(message)
			}

			await Promise.all(
				ids.map((id, index) =>
					tx.media.update({
						where: { id },
						data: { order: index + 1 }
					})
				)
			)
		})
	}

	private async getAllMediaSimple(storeId: string, dto: GetMediaDto) {
		const { objectType, type, page = 1, limit = 20 } = dto

		const skip = (page - 1) * limit

		const where: Prisma.MediaWhereInput = {
			storeId,
			...(objectType && { objectType }),
			...(type && { type })
		}

		const [items, total] = await this.prisma.$transaction([
			this.prisma.media.findMany({
				where,
				orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
				skip,
				take: limit
			}),
			this.prisma.media.count({ where })
		])

		return {
			data: items,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	private async getAllMediaAdvanced(storeId: string, dto: GetMediaDto) {
		const { searchTerm, objectType, type, page = 1, limit = 20 } = dto
		const skip = (page - 1) * limit

		let scoreMap = new Map<string, number>()

		if (searchTerm) {
			const { slugIds, titleIds, mediaIds } =
				await this.searchMediaAdvanced(storeId, searchTerm, objectType)

			scoreMap = buildScoreMap({ slugIds, titleIds, mediaIds })
		}

		const ids = Array.from(scoreMap.keys()).slice(0, 500)

		const items = await this.prisma.media.findMany({
			where: {
				storeId,
				...(objectType && { objectType }),
				...(type && { type }),
				...(ids.length && {
					objectId: { in: ids }
				})
			}
		})

		const enriched: MediaSearchResult[] = items.map(item => ({
			...item,
			score: scoreMap.get(item.objectId) || 0
		}))

		enriched.sort((a, b) => b.score - a.score)

		const paginated = enriched.slice(skip, skip + limit)

		return {
			data: paginated,
			meta: {
				total: enriched.length,
				page,
				limit,
				pages: Math.ceil(enriched.length / limit)
			}
		}
	}

	private async searchMediaAdvanced(
		storeId: string,
		searchTerm: string,
		objectType?: ObjectType
	) {
		const slugEntityType = mapToSlugEntityType(objectType)

		const slugMatches = slugEntityType
			? await this.prisma.slugCache.findMany({
					where: {
						storeId,
						entityType: slugEntityType,
						slug: {
							contains: searchTerm,
							mode: 'insensitive'
						}
					},
					select: { entityId: true }
				})
			: []

		let titleMatches: { id: string }[] = []

		if (objectType === ObjectType.PRODUCT) {
			titleMatches = await this.prisma.product.findMany({
				where: {
					translations: {
						some: {
							title: {
								contains: searchTerm,
								mode: 'insensitive'
							}
						}
					}
				},
				select: { id: true }
			})
		}

		if (objectType === ObjectType.CATEGORY) {
			titleMatches = await this.prisma.category.findMany({
				where: {
					translations: {
						some: {
							title: {
								contains: searchTerm,
								mode: 'insensitive'
							}
						}
					}
				},
				select: { id: true }
			})
		}

		const mediaMatches = await this.prisma.media.findMany({
			where: {
				storeId,
				OR: [
					{
						url: {
							contains: searchTerm,
							mode: 'insensitive'
						}
					},
					{
						publicId: {
							contains: searchTerm,
							mode: 'insensitive'
						}
					}
				]
			},
			select: { objectId: true }
		})

		return {
			slugIds: slugMatches.map(s => s.entityId),
			titleIds: titleMatches.map(t => t.id),
			mediaIds: mediaMatches.map(m => m.objectId)
		}
	}

	private async uploadToCloudinary(
		file: Express.Multer.File,
		folder: string
	) {
		const baseName = file.originalname.replace(/\.[^/.]+$/, '')
		const publicId = `${baseName}-${Date.now()}`

		try {
			const result = await this.cloudinary.uploadFile(
				file.buffer,
				publicId,
				file.mimetype,
				folder
			)

			const kind = file.mimetype.startsWith('video')
				? MediaKind.VIDEO
				: MediaKind.IMAGE

			return { ...result, kind }
		} catch {
			const counter = 1
			const uniqueId = `${publicId}-${counter}`

			const result = await this.cloudinary.uploadFile(
				file.buffer,
				uniqueId,
				file.mimetype,
				folder
			)

			const kind = file.mimetype.startsWith('video')
				? MediaKind.VIDEO
				: MediaKind.IMAGE

			return { ...result, kind }
		}
	}
}
