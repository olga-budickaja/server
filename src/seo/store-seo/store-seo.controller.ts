import { Controller } from '@nestjs/common';
import { StoreSeoService } from './store-seo.service';

@Controller('store-seo')
export class StoreSeoController {
  constructor(private readonly storeSeoService: StoreSeoService) {}
}
