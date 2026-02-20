import { Module } from '@nestjs/common';
import { ProductSeoService } from './product-seo.service';
import { ProductSeoController } from './product-seo.controller';

@Module({
  controllers: [ProductSeoController],
  providers: [ProductSeoService],
})
export class ProductSeoModule {}
