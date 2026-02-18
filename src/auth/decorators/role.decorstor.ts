import { SetMetadata } from '@nestjs/common'
import { EnumUserRole } from 'generated/prisma/client'

export const ROLES_KEY = 'roles'
export const Roles = (...roles: EnumUserRole[]) => SetMetadata(ROLES_KEY, roles)
