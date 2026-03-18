import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { PrismaRequest } from 'src/libs/prisma/types/prisma-request.type'

import { SlugService } from '../slug.service'

export const SlugEntity = createParamDecorator(
	async (
		data: { entityType: SlugEntityType; param: string },
		ctx: ExecutionContext
	): Promise<string> => {
		const request: PrismaRequest = ctx.switchToHttp().getRequest()

		const slugResolver = request.slugResolver as SlugService

		const slug = request.params[data.param] as string

		return slugResolver.resolve(request, slug, data.entityType)
	}
)
// export const SlugEntity = createParamDecorator(
// 	async (
// 		data: { entityType: SlugEntityType; param: string },
// 		ctx: ExecutionContext
// 	): Promise<string> => {
// 		const request: PrismaRequest = ctx.switchToHttp().getRequest()

// 		const prisma: PrismaService = request.prisma
// 		const slug = request.params[data.param] as string
// 		const storeId = request.storeId

// 		if (!slug) {
// 			throw new NotFoundException('Slug not provided')
// 		}

// 		const cacheKey = `${data.entityType}:${slug}`

// 		if (!request.slugCacheMap) {
// 			request.slugCacheMap = {}
// 		}

// 		if (request.slugCacheMap[cacheKey]) {
// 			return request.slugCacheMap[cacheKey]
// 		}

// 		const record = await prisma.slugCache.findFirst({
// 			where: {
// 				slug,
// 				storeId,
// 				entityType: data.entityType
// 			},
// 			select: {
// 				entityId: true
// 			}
// 		})

// 		if (!record) {
// 			throw new NotFoundException(`Entity not found for slug: ${slug}`)
// 		}

// 		request.slugCacheMap[cacheKey] = record.entityId

// 		return record.entityId
// 	}
// )
