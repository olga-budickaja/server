import { Injectable, NotFoundException } from '@nestjs/common'
import { hash } from 'argon2'
import { PrismaService } from 'prisma.service'
import { AuthDto } from 'src/auth/dto/auth.dto'
import { MessagesService } from 'src/i18n/messages/messages.service'

@Injectable()
export class UserService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
	) {}

	async getById(id: string, lang: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			include: { stores: true, favorites: true, orders: true }
		})
		if (!user) {
			this.notFoundUser(lang)
		}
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

	async create(dto: AuthDto) {
		return this.prisma.user.create({
			data: {
				name: dto.name,
				email: dto.email,
				password: await hash(dto.password)
			}
		})
	}

	private notFoundUser(lang: string) {
		const message = this.messageService.notFound('user', lang)
		throw new NotFoundException(message)
	}
}
