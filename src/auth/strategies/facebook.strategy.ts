import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { Profile, Strategy } from 'passport-facebook'

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
	constructor(private configService: ConfigService) {
		super({
			clientID: configService.getOrThrow<string>('FACEBOOK_APP_ID'),
			clientSecret: configService.getOrThrow<string>(
				'FACEBOOK_APP_SECRET'
			),
			callbackURL: `${configService.getOrThrow('SERVER_URL')}/auth/facebook/callback`,
			scope: ['email', 'public_profile'],
			profileFields: ['id', 'emails', 'name', 'picture.type(large)'] // обов'язково для email
		})
	}

	async validate(
		_accessToken: string,
		_refreshToken: string,
		profile: Profile,
		done: (err: any, user?: any) => void
	) {
		const email = profile.emails?.[0]?.value ?? null

		const user = {
			email,
			name: profile?.name ? profile.name : 'Anonimus',
			picture: profile.photos?.[0]?.value ?? null
		}

		done(null, user)
	}
}
