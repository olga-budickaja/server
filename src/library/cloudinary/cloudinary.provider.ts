import { ConfigService } from '@nestjs/config'
import { v2 as cloudinary } from 'cloudinary'
import { getCloudinaryConfig } from 'src/config/cloudinary.config'

export const CloudinaryProvider = {
	provide: 'CLOUDINARY',
	inject: [ConfigService],
	useFactory: (configService: ConfigService) => {
		const options = getCloudinaryConfig(configService)
		cloudinary.config(options)
		return cloudinary
	}
}
