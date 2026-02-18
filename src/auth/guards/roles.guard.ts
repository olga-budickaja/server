import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { EnumUserRole } from 'generated/prisma/client'

import { ROLES_KEY } from '../decorators/role.decorstor'

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const requiredRoles = this.reflector.getAllAndOverride<EnumUserRole[]>(
			ROLES_KEY,
			[context.getHandler(), context.getClass()]
		)
		if (!requiredRoles || requiredRoles.length === 0) {
			return true
		}

		const request = context

			.switchToHttp()
			.getRequest<
				Request & { user?: { role?: EnumUserRole | EnumUserRole[] } }
			>()
		const user = request.user

		if (!user || !user.role) return false

		if (Array.isArray(user.role)) {
			return user.role.some(role => requiredRoles.includes(role))
		}

		return requiredRoles.includes(user.role)
	}
}

// @Injectable()
// export class RolesGuard implements CanActivate {
// 	constructor(private reflector: Reflector) {}

// 	canActivate(context: ExecutionContext): boolean {
// 		const requiredRoles = this.reflector.getAllAndOverride<EnumUserRole[]>(
// 			ROLES_KEY,
// 			[context.getHandler(), context.getClass()]
// 		)
// 		if (!requiredRoles || requiredRoles.length === 0) {
// 			return true
// 		}

// 		const req = context
// 			.switchToHttp()
// 			.getRequest<
// 				Request & { user?: { role?: EnumUserRole | EnumUserRole[] } }
// 			>()
// 		const user = req.user
// 		if (!user || !user.role) return false

// 		if (Array.isArray(user.role)) {
// 			return user.role.some(role => requiredRoles.includes(role))
// 		}

// 		return requiredRoles.includes(user.role)
// 	}
// }
