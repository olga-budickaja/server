import { Module } from '@nestjs/common';
import { CategorySeoService } from './category-seo.service';
import { CategorySeoController } from './category-seo.controller';

@Module({
  controllers: [CategorySeoController],
  providers: [CategorySeoService],
})
export class CategorySeoModule {}
