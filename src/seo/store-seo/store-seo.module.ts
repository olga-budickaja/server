import { Module } from '@nestjs/common'
import { StoreService } from 'src/store/store.service'

import { SeoModule } from '../seo.module'
import { StoreSeoController } from './store-seo.controller'
import { StoreSeoService } from './store-seo.service'

@Module({
	imports: [SeoModule],
	controllers: [StoreSeoController],
	providers: [StoreSeoService, StoreService]
})
export class StoreSeoModule {}
