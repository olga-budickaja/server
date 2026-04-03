import { Module } from '@nestjs/common'
import { BreadcrumbModule } from 'src/breadcrumb/breadcrumb.module'
import { MediaModule } from 'src/media/media.module'

import { PromotionController } from './promotion.controller'
import { PromotionService } from './promotion.service'

@Module({
	imports: [MediaModule, BreadcrumbModule],
	controllers: [PromotionController],
	providers: [PromotionService],
	exports: [PromotionService]
})
export class PromotionModule {}
