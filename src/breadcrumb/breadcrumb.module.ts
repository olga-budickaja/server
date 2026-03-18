import { Module } from '@nestjs/common'

import { BreadcrumbController } from './breadcrumb.controller'
import { BreadcrumbService } from './breadcrumb.service'

@Module({
	controllers: [BreadcrumbController],
	providers: [BreadcrumbService],
	exports: [BreadcrumbService]
})
export class BreadcrumbModule {}
