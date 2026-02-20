import { Module } from '@nestjs/common';
import { StoreSeoService } from './store-seo.service';
import { StoreSeoController } from './store-seo.controller';

@Module({
  controllers: [StoreSeoController],
  providers: [StoreSeoService],
})
export class StoreSeoModule {}
