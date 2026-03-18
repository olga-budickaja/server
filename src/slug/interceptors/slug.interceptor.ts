import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { Request } from 'express'
import { mergeMap, Observable } from 'rxjs'
import { SlugEntityType } from 'src/generated/prisma/enums'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { StoreRequest } from 'src/store/types/request-store.type'

import {
	CREATE_SLUGS_KEY,
	CreateSlugsOptions
} from '../decorators/create-slug.decorator'
import { SlugService } from '../slug.service'
import { SlugRequestBody, SlugTranslationInput } from '../types/slug-body.type'

@Injectable()
export class SlugInterceptor implements NestInterceptor {
	constructor(
		private reflector: Reflector,
		private prisma: PrismaService,
		private slugService: SlugService
	) {}

	intercept(
		context: ExecutionContext,
		next: CallHandler
	): Observable<unknown> {
		const options = this.reflector.get<CreateSlugsOptions>(
			CREATE_SLUGS_KEY,
			context.getHandler()
		)

		if (!options) return next.handle()

		const request = context
			.switchToHttp()
			.getRequest<StoreRequest & { body: SlugRequestBody }>()

		const body = request.body as SlugRequestBody

		return next.handle().pipe(
			mergeMap(
				async (result: {
					id?: string
					translations: SlugTranslationInput[]
				}) => {
					if (!result?.id) return result

					let storeId: string

					if (options.entityType === SlugEntityType.STORE) {
						storeId = result.id
					} else {
						storeId = request.storeId
					}

					const translations: SlugTranslationInput[] =
						result.translations ?? body.translations
					if (!translations?.length) return result

					await this.slugService.createOrUpdateSlugs(
						storeId,
						result.id,
						options.entityType,
						translations
					)

					return result
				}
			)
		)
	}
}
