import { Module } from '@nestjs/common'

import { PromotionEngineService } from './promotion-engine.service'

@Module({
	providers: [PromotionEngineService],
	exports: [PromotionEngineService]
})
export class PromotionEngineModule {}
