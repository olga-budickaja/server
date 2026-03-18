import { Request } from 'express'
import { SlugService } from 'src/slug/slug.service'

import { PrismaService } from '../prisma.service'

export interface PrismaRequest extends Request {
	prisma: PrismaService
	storeId: string
	slugResolver?: SlugService
	slugCacheMap?: Record<string, string>
}
