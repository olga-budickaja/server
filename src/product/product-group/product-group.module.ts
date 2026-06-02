import { Module } from '@nestjs/common'
import { MediaModule } from 'src/media/media.module'

import { ProductGroupController } from './product-group.controller'
import { ProductGroupService } from './product-group.service'

@Module({
	imports: [MediaModule],
	controllers: [ProductGroupController],
	providers: [ProductGroupService]
})
export class ProductGroupModule {}
