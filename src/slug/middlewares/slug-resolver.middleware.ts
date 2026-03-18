import { Injectable, NestMiddleware } from '@nestjs/common'
import { PrismaRequest } from 'src/libs/prisma/types/prisma-request.type'

import { SlugService } from '../slug.service'

@Injectable()
export class SlugResolverMiddleware implements NestMiddleware {
	constructor(private slugService: SlugService) {}

	use(req: PrismaRequest, res: any, next: () => void) {
		req.slugResolver = this.slugService
		next()
	}
}
