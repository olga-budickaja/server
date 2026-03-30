import { Module } from '@nestjs/common'

import { SeoModule } from '../seo.module'
import { ProductSeoController } from './product-seo.controller'
import { ProductSeoService } from './product-seo.service'

@Module({
	imports: [SeoModule],
	controllers: [ProductSeoController],
	providers: [ProductSeoService],
	exports: [ProductSeoService]
})
export class ProductSeoModule {}
