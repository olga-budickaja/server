import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'

import { BreadcrumbController } from './breadcrumb.controller'
import { BreadcrumbService } from './breadcrumb.service'

@Module({
	controllers: [BreadcrumbController],
	providers: [BreadcrumbService, PrismaService],
	exports: [BreadcrumbService]
})
export class BreadcrumbModule {}
