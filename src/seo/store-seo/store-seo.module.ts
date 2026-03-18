import { Module } from '@nestjs/common'
import { MediaModule } from 'src/media/media.module'
import { StoreService } from 'src/store/store.service'

import { StoreSeoController } from './store-seo.controller'
import { StoreSeoService } from './store-seo.service'

@Module({
	imports: [MediaModule],
	controllers: [StoreSeoController],
	providers: [StoreSeoService, StoreService]
})
export class StoreSeoModule {}
