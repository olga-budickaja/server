import { Module } from '@nestjs/common'
import { RedisModule } from 'src/libs/redis/redis.module'

import { CartService } from './cart.service'

@Module({
	imports: [RedisModule],
	providers: [CartService],
	exports: [CartService]
})
export class CartModule {}
