import { Module } from '@nestjs/common'
import { PrismaService } from 'prisma.service'

import { PromotionEngineService } from './promotion-engine.service'

@Module({
	providers: [PromotionEngineService, PrismaService],
	exports: [PromotionEngineService]
})
export class PromotionEngineModule {}
