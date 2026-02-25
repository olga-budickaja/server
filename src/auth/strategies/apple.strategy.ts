import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { Profile, Strategy, VerifyCallback } from 'passport-appleid'
import * as path from 'path'

@Injectable()
export class AppleStrategy extends PassportStrategy(Strategy, 'apple') {
	constructor(private readonly configService: ConfigService) {
		super({
			clientID: configService.getOrThrow<string>('APPLE_SERVICE_ID'),
			callbackURL: `${configService.getOrThrow('SERVER_URL')}/auth/apple/callback`,
			teamId: configService.getOrThrow<string>('APPLE_TEAM_ID'),
			keyIdentifier: configService.getOrThrow<string>('APPLE_KEY_ID'),
			privateKeyPath: path.join(
				__dirname,
				'./AuthKey_' +
					configService.getOrThrow<string>('APPLE_KEY_ID') +
					'.p8'
			),
			scope: ['email', 'name'],
			passReqToCallback: false
		})
	}

	async validate(
		_accessToken: string,
		_refreshToken: string,
		profile: Profile,
		done: VerifyCallback
	): Promise<any> {
		const email = profile.emails?.[0]?.value ?? null

		const firstName = profile.name?.firstName ?? null
		const lastName = profile.name?.lastName ?? null

		const user = {
			email,
			name: firstName && lastName ? `${firstName} ${lastName}` : null,
			provider: 'apple',
			providerId: profile.id
		}

		done(null, user)
	}
}
