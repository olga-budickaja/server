import { Module } from '@nestjs/common'
import { MediaModule } from 'src/media/media.module'
import { ProductSeoModule } from 'src/seo/product-seo/product-seo.module'

import { ProductModule } from '../product.module'
import { ProductImportController } from './product-import.controller'
import { ProductImportService } from './product-import.service'

@Module({
	imports: [ProductModule, ProductSeoModule, MediaModule],
	controllers: [ProductImportController],
	providers: [ProductImportService]
})
export class ProductImportModule {}
