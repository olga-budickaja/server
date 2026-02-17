import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy as PinterestStrategyLib } from "passport-pinterest";
import { Profile } from "passport";

@Injectable()
export class PinterestStrategy extends PassportStrategy(PinterestStrategyLib, 'pinterest') {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.getOrThrow<string>('PINTEREST_CLIENT_ID')!,
            clientSecret: configService.getOrThrow<string>('PINTEREST_CLIENT_SECRET')!,
            callbackURL: `${configService.getOrThrow('SERVER_URL')}/auth/pinterest/callback`,
            scope: ['read_public', 'read_relationships'],
            state: true
        });
    }

    async validate(_accessToken: string, _refreshToken: string, profile: Profile): Promise<any> {
        const { displayName, emails, photos } = profile || {};

        return {
            email: emails?.[0]?.value ?? null,
            name: displayName,
            picture: photos?.[0]?.value ?? null,
        }

    }
}
