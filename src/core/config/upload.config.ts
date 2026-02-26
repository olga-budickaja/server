/* eslint-disable @typescript-eslint/no-unsafe-call */
import { BadRequestException } from '@nestjs/common'
import { memoryStorage } from 'multer'

export const uploadOptions = {
	storage: memoryStorage(),
	limits: {
		fileSize: 20 * 1024 * 1024 // 20MB
	},
	// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
	fileFilter: (req: any, file: Express.Multer.File, callback: Function) => {
		const allowedTypes = [
			'image/jpeg',
			'image/png',
			'image/webp',
			'video/mp4'
		]

		console.log('Received file mimetype:', file.mimetype)

		if (!allowedTypes.includes(file.mimetype)) {
			// Multer очікує Error + false
			// eslint-disable-next-line @typescript-eslint/no-unsafe-return
			return callback(
				new BadRequestException('Неприпустимий тип файлу'),
				false
			)
		}

		callback(null, true)
	}
}
