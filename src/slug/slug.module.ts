import { Global, Module } from '@nestjs/common'

import { SlugInterceptor } from './interceptors/slug.interceptor'
import { SlugService } from './slug.service'

@Global()
@Module({
	providers: [SlugService, SlugInterceptor],
	exports: [SlugService, SlugInterceptor]
})
export class SlugModule {}
