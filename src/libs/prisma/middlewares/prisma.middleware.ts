import { Injectable, NestMiddleware } from '@nestjs/common'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import { PrismaRequest } from '../types/prisma-request.type'

@Injectable()
export class PrismaMiddleware implements NestMiddleware {
	constructor(private prisma: PrismaService) {}

	use(req: PrismaRequest, res: any, next: () => void) {
		req.prisma = this.prisma
		next()
	}
}
