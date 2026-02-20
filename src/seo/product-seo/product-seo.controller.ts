import { Controller } from '@nestjs/common';
import { ProductSeoService } from './product-seo.service';

@Controller('product-seo')
export class ProductSeoController {
  constructor(private readonly productSeoService: ProductSeoService) {}
}
