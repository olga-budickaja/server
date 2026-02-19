import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { User } from 'generated/prisma/client'
import { I18nContext } from 'nestjs-i18n'

export const Lang = createParamDecorator(
	(_: unknown, ctx: ExecutionContext) => {
		const i18n = I18nContext.current(ctx)
		const request = ctx

			.switchToHttp()
			.getRequest<Request & { user?: User }>()
		const userLang = (request.user?.language ??
			i18n?.lang ??
			'en') as string

		return userLang
	}
)
