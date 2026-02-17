/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class PrismaService extends PrismaClient {
	constructor() {
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		const adapter = new PrismaPg({
			connectionString: process.env.DATABASE_URL as string
		})
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		super({ adapter })
	}
}
