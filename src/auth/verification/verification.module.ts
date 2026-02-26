import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PrismaService } from 'prisma.service'
import { getJwtConfig } from 'src/core/config/jwt.config'
import { MessagesService } from 'src/languages/messages/messages.service'
import { RedisService } from 'src/libs/redis/redis.service'
import { UserModule } from 'src/user/user.module'

import { VerificationController } from './verification.controller'
import { VerificationService } from './verification.service'

@Module({
	imports: [
		UserModule,
		ConfigModule,
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: getJwtConfig
		})
	],
	controllers: [VerificationController],
	providers: [
		VerificationService,
		PrismaService,
		RedisService,
		MessagesService
	]
})
export class VerificationModule {}
