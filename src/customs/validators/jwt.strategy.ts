import { AuthenticationInvalidAccessTokenException } from 'src/modules/authentication/exceptions/authentication-invalid-access-token.exception';
import { accessTokenSecret } from './access-token.config';
import { Injectable } from "@nestjs/common";
import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import { IAccessTokenPayload } from "../interfaces/accessTokenPayload.interface";


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt-access'){
    // This strategy is used to validate the access token for access token not refresh token.
    constructor() {
        super({
          jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),  // Token'ı HTTP header'dan al
          secretOrKey: accessTokenSecret(),  // JWT'yi doğrulamak için kullanılan secret key
          issuer: 'dsl-saas',
          audience: 'dsl-ionic-app-user'
        });
    }
    
    // After the token is validated, this function is called to return the payload.
    async validate(payload: IAccessTokenPayload) {
        if (!payload.sub || !payload.profileId) {
            throw new AuthenticationInvalidAccessTokenException();
        }

        return payload;
    }
}
