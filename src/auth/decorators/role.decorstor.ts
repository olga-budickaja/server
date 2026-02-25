import { SetMetadata } from '@nestjs/common'
import { EnumUserRole } from 'src/generated/prisma/enums'

export const ROLES_KEY = 'roles'
export const Roles = (...roles: EnumUserRole[]) => SetMetadata(ROLES_KEY, roles)
