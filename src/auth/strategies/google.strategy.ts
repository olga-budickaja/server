import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Profile, Strategy, VerifyCallback } from "passport-google-oauth20";

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.getOrThrow<string>('GOOGLE_CLIENT_ID')!,
            clientSecret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET')!,
            callbackURL: `${configService.getOrThrow('SERVER_URL')}/auth/google/callback`,
            scope: ['email', 'profile']
        });
        }

    async validate(_accessToken: string, _refreshToken: string, profile: Profile, done: VerifyCallback): Promise<any> {
        const { displayName, emails, photos } = profile || {};

        const user = {
            email: emails?.[0]?.value ?? null,
            name: displayName,
            picture: photos?.[0]?.value ?? null,
        }

        done(null, user);
    }
}
