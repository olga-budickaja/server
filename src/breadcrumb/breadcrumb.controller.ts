import { Controller } from '@nestjs/common';
import { BreadcrumbService } from './breadcrumb.service';

@Controller('breadcrumb')
export class BreadcrumbController {
  constructor(private readonly breadcrumbService: BreadcrumbService) {}
}
