import { Injectable } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { createSlug } from 'src/utils/slugify'

import { CreateStoreDto } from './dto/create-store.dto'

@Injectable()
export class StoreService {
	constructor(private prisma: PrismaService) {}

	async create(dto: CreateStoreDto) {
		const slug = await this.generateUniqueSlug(dto.title)
		return this.prisma.store.create({
			data: {
				title: dto.title,
				slug
			}
		})
	}

	// async update(id: string, name: string) {
	// 	return this.prisma.store.update({ where: { id }, data: { name } })
	// }

	// async delete(id: string) {
	// 	return this.prisma.store.delete({ where: { id } })
	// }

	private async generateUniqueSlug(title: string) {
		let slug = createSlug(title)
		let counter = 1

		while (await this.prisma.store.findUnique({ where: { slug } })) {
			slug = `${createSlug(title)}_${counter++}`
		}

		return slug
	}
}
