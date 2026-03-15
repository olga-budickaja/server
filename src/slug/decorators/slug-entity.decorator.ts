import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { Request } from 'express'
import { StoreRequest } from 'src/store/types/request-store.type'

export const SlugEntity = createParamDecorator(
	(data: { entityType: string; param: string }, ctx: ExecutionContext) => {
		const request: StoreRequest = ctx.switchToHttp().getRequest()

		return {
			slug: request.params[data.param],
			storeId: request.storeId,
			entityType: data.entityType
		}
	}
)
