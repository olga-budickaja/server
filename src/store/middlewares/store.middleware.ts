import { Injectable, NestMiddleware } from '@nestjs/common'
import { NextFunction, Response } from 'express'
import { PrismaService } from 'prisma.service'
import type { Store } from 'src/generated/prisma/client'
import { SlugEntityType } from 'src/generated/prisma/enums'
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

		let store: Store
		if (!storeId) {
			const slugCashe = await this.prisma.slugCache.findFirst({
				where: { slug: storeSlug, entityType: SlugEntityType.STORE }
			})
			if (!slugCashe) return res.status(404).send('Store not found')
			storeId = slugCashe.entityId
			await this.redis.set(cacheKey, storeId)

			store = await this.prisma.store.findUniqueOrThrow({
				where: { id: slugCashe.entityId }
			})
		} else {
			store = await this.prisma.store.findUniqueOrThrow({
				where: { id: storeId }
			})
		}

		if (!store) return res.status(404).send('Store not found')

		if (store.domain) {
			const cleanUrl = `https://${store.domain}${req.originalUrl.replace(`/${storeSlug}`, '')}`
			return res.redirect(301, cleanUrl)
		}

		req.storeId = storeId
		next()
	}
}
