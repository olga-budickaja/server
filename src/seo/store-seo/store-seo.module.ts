import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'

import { StoreSeoController } from './store-seo.controller'
import { StoreSeoService } from './store-seo.service'

@Module({
	controllers: [StoreSeoController],
	providers: [StoreSeoService, PrismaService]
})
export class StoreSeoModule {}
