import { Module } from '@nestjs/common';
import { BreadcrumbService } from './breadcrumb.service';
import { BreadcrumbController } from './breadcrumb.controller';

@Module({
  controllers: [BreadcrumbController],
  providers: [BreadcrumbService],
})
export class BreadcrumbModule {}
