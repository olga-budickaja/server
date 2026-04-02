import { Module } from '@nestjs/common'
import { MediaModule } from 'src/media/media.module'
import { SeoModule } from 'src/seo/seo.module'

import { ProductModule } from '../product.module'
import { ProductImportController } from './product-import.controller'
import { ProductImportService } from './product-import.service'

@Module({
	imports: [ProductModule, MediaModule, SeoModule],
	controllers: [ProductImportController],
	providers: [ProductImportService]
})
export class ProductImportModule {}
