import crypto from 'crypto'
import { PrismaService } from 'prisma.service'
import type { TokenType } from 'src/generated/prisma/client'

export async function generateToken(
	prismaService: PrismaService,
	userId: string,
	type: TokenType,
	isUUID: boolean = false
) {
	const token = isUUID
		? crypto.randomUUID()
		: Math.floor(Math.random() * (10000000 - 100000) + 100000).toString()

	const expiresIn = new Date(new Date().getTime() + 300000)

	const existingToken = await prismaService.token.findFirst({
		where: {
			type,
			user: { id: userId }
		}
	})

	if (existingToken) {
		await prismaService.token.delete({
			where: { id: existingToken.id }
		})
	}

	const newToken = await prismaService.token.create({
		data: {
			token,
			expiresIn,
			type,
			user: {
				connect: {
					id: userId
				}
			}
		},
		include: {
			user: true
		}
	})

	return newToken
}
