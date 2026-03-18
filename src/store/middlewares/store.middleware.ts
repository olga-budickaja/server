import { Injectable, NestMiddleware } from '@nestjs/common'
import { NextFunction, Response } from 'express'
import type { Store } from 'src/generated/prisma/client'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { RedisService } from 'src/libs/redis/redis.service'

import { StoreRequest } from '../types/request-store.type'

@Injectable()
export class StoreSlugMiddleware implements NestMiddleware {
	constructor(
		private prisma: PrismaService,
		private redis: RedisService
	) {}

	async use(req: StoreRequest, res: Response, next: NextFunction) {
		const storeSlug = req.params.storeSlug as string

		if (!storeSlug) return next()

		const cacheKey = `storeSlug:${storeSlug}`
		let storeId = await this.redis.get(cacheKey)

		let store: Store | null = null

		try {
			if (!storeId) {
				const slugCache = await this.prisma.slugCache.findFirst({
					where: {
						slug: storeSlug,
						entityType: SlugEntityType.STORE
					},
					select: { entityId: true }
				})

				if (!slugCache) {
					return res.status(404).send('Store not found')
				}

				storeId = slugCache.entityId
				await this.redis.set(cacheKey, storeId)
			}

			store = await this.prisma.store.findUnique({
				where: { id: storeId }
			})

			if (!store) return res.status(404).send('Store not found')

			if (store.domain) {
				const cleanUrl = `https://${store.domain}${req.originalUrl.replace(`/${storeSlug}`, '')}`
				return res.redirect(301, cleanUrl)
			}

			req.storeId = storeId
			next()
		} catch (e) {
			console.error('STORE MIDDLEWARE ERROR:', e)
			return next()
		}

		if (store.domain) {
			const cleanUrl = `https://${store.domain}${req.originalUrl.replace(`/${storeSlug}`, '')}`
			return res.redirect(301, cleanUrl)
		}

		req.storeId = storeId
	}
}
