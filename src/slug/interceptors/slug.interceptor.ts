import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { Request } from 'express'
import { mergeMap, Observable } from 'rxjs'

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
			.getRequest<Request & { body: SlugRequestBody }>()

		const body = request.body as SlugRequestBody
		const storeId =
			typeof request.params.storeId === 'string'
				? request.params.storeId
				: body.storeId

		return next.handle().pipe(
			mergeMap(
				async (result: {
					id?: string
					translations: SlugTranslationInput[]
				}) => {
					if (!result?.id || !storeId) return result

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
