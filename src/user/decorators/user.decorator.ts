import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { User } from 'src/generated/prisma/client'

export const CurrentUser = createParamDecorator(
	(data: keyof User, ctx: ExecutionContext) => {
		const request = ctx

			.switchToHttp()
			.getRequest<Request & { user?: User }>()
		const user = request.user

		if (!user) {
			return null
		}

		return data ? user[data] : user
	}
)
