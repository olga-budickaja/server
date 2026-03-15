import { Module } from '@nestjs/common'
import { RedisModule } from 'src/libs/redis/redis.module'
import { PromotionEngineModule } from 'src/product/product-promotion/promotion-engine/promotion-engine.module'

import { CartService } from './cart.service'

@Module({
	imports: [RedisModule, PromotionEngineModule],
	providers: [CartService],
	exports: [CartService]
})
export class CartModule {}
