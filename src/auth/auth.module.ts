import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PrismaService } from 'prisma.service'
import { getJwtConfig } from 'src/config/jwt.config'
import { RedisModule } from 'src/core/redis/redis.module'
import { RedisService } from 'src/core/redis/redis.service'
import { UserModule } from 'src/user/user.module'
import { UserService } from 'src/user/user.service'

import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
// import { AppleStrategy } from './strategies/apple.strategy'
import { FacebookStrategy } from './strategies/facebook.strategy'
import { GoogleStrategy } from './strategies/google.strategy'
import { JwtStrategy } from './strategies/jwt.strategy'

@Module({
	imports: [
		UserModule,
		ConfigModule,
		RedisModule,
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: getJwtConfig
		})
	],
	controllers: [AuthController],
	providers: [
		AuthService,
		RedisService,
		PrismaService,
		UserService,
		JwtStrategy,
		GoogleStrategy,
		FacebookStrategy
		// AppleStrategy
	]
})
export class AuthModule {}
