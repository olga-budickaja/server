import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { I18nContext } from 'nestjs-i18n'
import { EnumLanguage } from 'src/generated/prisma/enums'

import { toI18n } from '../utils/map-language.util'

export const Lang = createParamDecorator(
	(_: unknown, ctx: ExecutionContext) => {
		const i18n = I18nContext.current(ctx)

		const request = ctx
			.switchToHttp()
			.getRequest<Request & { user?: { language?: EnumLanguage } }>()

		if (request.user?.language) {
			return toI18n(request.user.language)
		}

		return i18n?.lang ?? 'en'
	}
)
