import { Controller } from '@nestjs/common';
import { CategorySeoService } from './category-seo.service';

@Controller('category-seo')
export class CategorySeoController {
  constructor(private readonly categorySeoService: CategorySeoService) {}
}
