import {
	createParamDecorator,
	ExecutionContext,
	NotFoundException
} from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { PrismaRequest } from 'src/libs/prisma/types/prisma-request.type'

export const SlugEntity = createParamDecorator(
	async (
		data: { param: string },
		ctx: ExecutionContext
	): Promise<{ entityId: string; entityType: SlugEntityType }> => {
		const request: PrismaRequest = ctx.switchToHttp().getRequest()
		const slug = request.params[data.param]

		if (!slug) {
			throw new NotFoundException('Slug parameter not found in request')
		}

		const slugValue = Array.isArray(slug) ? slug[0] : slug

		const record = await request.prisma.slug.findFirst({
			where: {
				slug: slugValue,
				storeId: request.storeId
			}
		})

		if (!record) {
			throw new NotFoundException('Slug not found')
		}

		return {
			entityId: record.entityId,
			entityType: record.entityType
		}
	}
)
