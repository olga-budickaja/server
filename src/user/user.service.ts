import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { hash } from 'argon2'
import { Prisma } from 'generated/prisma/client'
import { PrismaService } from 'prisma.service'
import { AuthDto } from 'src/auth/dto/auth.dto'
import { MessagesService } from 'src/languages/messages/messages.service'

import { UpdateUserDto } from './dto/update-user.dto'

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

	async findAll() {
		return this.prisma.user.findMany()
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
		return this.prisma.user.create({
			data: {
				name: dto.name,
				email: dto.email,
				password: await hash(dto.password)
			}
		})
	}

	async update(id: string, dto: UpdateUserDto, lang: string) {
		await this.getById(id, lang)

		const updateData: Prisma.UserUpdateInput = {} as Prisma.UserUpdateInput

		if (dto.name) updateData.name = dto.name
		if (dto.email) updateData.email = dto.email
		if (dto.password) updateData.password = await hash(dto.password)
		if (dto.role) updateData.role = dto.role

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
