import { Global, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from 'src/generated/prisma/client'
import { EnumLanguage, SlugEntityType } from 'src/generated/prisma/enums'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { PrismaRequest } from 'src/libs/prisma/types/prisma-request.type'
import { RedisService } from 'src/libs/redis/redis.service'
import { createSlug } from 'src/utils/slugify'

@Global()
@Injectable()
export class SlugService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly redis: RedisService
	) {}

	async createOrUpdateSlugs(
		storeId: string,
		entityId: string,
		entityType: SlugEntityType,
		translations: {
			language: EnumLanguage
			title?: string
			name?: string
			label?: string
		}[]
	) {
		await this.prisma.$transaction(async prisma => {
			for (const t of translations) {
				const text =
					t.title?.trim() || t.name?.trim() || t.label?.trim()

				if (!text) {
					throw new Error(
						`Cannot generate slug: no title, name, or label provided for language ${t.language}`
					)
				}
				const slug = await this.generateUniqueSlug(
					prisma,
					storeId,
					text,
					t.language
				)

				await prisma.slug.upsert({
					where: {
						storeId_slug_language: {
							storeId,
							slug,
							language: t.language
						}
					},
					update: { entityId, entityType },
					create: {
						storeId,
						slug,
						language: t.language,
						entityType,
						entityId
					}
				})

				await prisma.slugCache.deleteMany({
					where: {
						storeId,
						entityId,
						entityType,
						language: t.language
					}
				})

				await this.redis.del(`slug:${storeId}:${entityType}:${slug}`)

				await prisma.slugCache.create({
					data: {
						storeId,
						slug,
						entityType,
						entityId,
						language: t.language
					}
				})
			}
		})
	}

	async resolve(
		req: PrismaRequest,
		slug: string,
		entityType: SlugEntityType
	): Promise<string> {
		const storeId = req.storeId

		if (!slug) {
			throw new NotFoundException('Slug not provided')
		}

		const requestKey = `${entityType}:${slug}`

		if (!req.slugCacheMap) req.slugCacheMap = {}

		if (req.slugCacheMap[requestKey]) {
			return req.slugCacheMap[requestKey]
		}

		const redisKey = `slug:${storeId}:${entityType}:${slug}`
		let entityId = await this.redis.get(redisKey)

		console.log('slug: ', slug)
		console.log('storeId: ', storeId)
		console.log('entityType: ', entityType)

		if (!entityId) {
			const record = await this.prisma.slugCache.findFirst({
				where: {
					slug,
					storeId,
					entityType
				},
				select: { entityId: true }
			})

			if (!record) {
				throw new NotFoundException(`Entity not found: ${slug}`)
			}

			entityId = record.entityId

			await this.redis.set(redisKey, entityId)
		}

		req.slugCacheMap[requestKey] = entityId

		return entityId
	}

	async resolveMany(
		req: PrismaRequest,
		slugs: string[],
		entityType: SlugEntityType
	): Promise<Record<string, string>> {
		const result: Record<string, string> = {}

		await Promise.all(
			slugs.map(async slug => {
				result[slug] = await this.resolve(req, slug, entityType)
			})
		)

		return result
	}

	async deleteSlugsForEntity(
		storeId: string,
		entityId: string,
		entityType: SlugEntityType
	) {
		const slugs = await this.prisma.slugCache.findMany({
			where: { storeId, entityId, entityType },
			select: { slug: true, language: true }
		})

		await this.prisma.slugCache.deleteMany({
			where: { storeId, entityId, entityType }
		})

		await Promise.all(
			slugs.map(s =>
				this.redis.del(`slug:${storeId}:${entityType}:${s.slug}`)
			)
		)
	}

	private async generateUniqueSlug(
		prisma: Prisma.TransactionClient,
		storeId: string,
		title: string,
		language: EnumLanguage
	): Promise<string> {
		const baseSlug = createSlug(title)
		let slug = baseSlug
		let counter = 0
		while (true) {
			const exists = await prisma.slug.findFirst({
				where: { storeId, language, slug }
			})
			if (!exists) {
				return slug
			}
			counter++
			slug = `${baseSlug}-${counter}`
		}
	}
}
