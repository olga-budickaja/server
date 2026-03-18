import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { hash } from 'argon2'
import { AuthDto } from 'src/auth/dto/auth.dto'
import { Prisma, type User } from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import { UpdateUserDto } from './dto/update-user.dto'
import { PaginatedResult, PaginationParams } from './types/pagination.type'

@Injectable()
export class UserService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getById(id: string, lang: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			include: {
				stores: true,
				favorites: true,
				orders: true,
				reviews: true
			}
		})
		if (!user) {
			this.notFoundUser(lang)
		}

		console.log(user)
		return user
	}

	async getByEmail(email: string, lang: string) {
		const user = await this.prisma.user.findUnique({
			where: { email },
			include: { stores: true, favorites: true, orders: true }
		})
		if (!user) {
			this.notFoundUser(lang)
		}
		return user
	}

	async findAll(
		params: PaginationParams = {}
	): Promise<PaginatedResult<User>> {
		const page = params.page && params.page > 0 ? params.page : 1
		const limit = params.limit && params.limit > 0 ? params.limit : 10
		const skip = (page - 1) * limit

		const [data, total] = await this.prisma.$transaction([
			this.prisma.user.findMany({
				skip,
				take: limit,
				orderBy: { createdAt: 'desc' }
			}),
			this.prisma.user.count()
		])

		const totalPages = Math.ceil(total / limit)

		return { data, total, page, limit, totalPages }
	}

	async toggleFavorite(productId: string, userId: string, lang: string) {
		const user = await this.getById(userId, lang)

		const isExist = user?.favorites.some(item => item?.id === productId)

		await this.prisma.user.update({
			where: { id: userId },
			data: {
				favorites: {
					[isExist ? 'disconnect' : 'connect']: { id: productId }
				}
			}
		})

		return true
	}

	async create(dto: AuthDto) {
		return await this.prisma.user.create({
			data: {
				name: dto.name,
				email: dto.email,
				password: await hash(dto.password)
			}
		})
	}

	async update(id: string, dto: UpdateUserDto, lang: string) {
		await this.getById(id, lang)

		const updateData: Prisma.UserUpdateInput = {
			...(dto.name && { name: dto.name }),
			...(dto.email && { email: dto.email }),
			...(dto.password && { password: await hash(dto.password) }),
			...(dto.role && { role: dto.role }),
			...(dto.language && { language: dto.language })
		}

		if (Object.keys(updateData).length === 0) {
			const message = this.messageService.validationError('data', lang)
			throw new BadRequestException(message)
		}

		return this.prisma.user.update({
			where: { id },
			data: updateData
		})
	}

	async delete(id: string, lang: string) {
		await this.getById(id, lang)

		await this.prisma.user.delete({ where: { id } })

		return true
	}

	private notFoundUser(lang: string) {
		const message = this.messageService.notFound('user', lang)
		throw new NotFoundException(message)
	}
}
