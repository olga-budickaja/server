import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'

import { SlugInterceptor } from './interceptors/slug.interceptor'
import { SlugService } from './slug.service'

@Module({
	providers: [SlugService, SlugInterceptor, PrismaService],
	exports: [SlugService, SlugInterceptor]
})
export class SlugModule {}
