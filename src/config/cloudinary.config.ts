import { ConfigService } from '@nestjs/config'
import { ConfigOptions } from 'cloudinary'

export const getCloudinaryConfig = (
	configService: ConfigService
): ConfigOptions => ({
	cloud_name: configService.getOrThrow<string>('CLOUDINARY_NAME'),
	api_key: configService.getOrThrow<string>('CLOUDINARY_API_KEY'),
	api_secret: configService.getOrThrow<string>('CLOUDINARY_API_SECRET')
})
