import { AuthenticationInvalidCreateProfileTokenException } from 'src/modules/authentication/exceptions/authentication-invalid-create-profile-token.exception';
import { createProfileTokenSecret } from './create-profile-token.config';
import { Injectable } from "@nestjs/common";
import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import { ICreateProfileTokenPayload } from "../interfaces/createProfileTokenPayload.interface";


@Injectable()
export class JwtCreateProfileStrategy extends PassportStrategy(Strategy, 'jwt-create-profile'){
    // This strategy is used to validate the access token for access token not refresh token.
    constructor() {
        super({
          jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),  // Token'ı HTTP header'dan al
          secretOrKey: createProfileTokenSecret(), // JWT'yi doğrulamak için kullanılan secret key
          issuer: 'dsl-saas',
          audience: 'dsl-ionic-app-user'
        });
    }
    // After the token is validated, this function is called to return the payload.
    async validate(payload: ICreateProfileTokenPayload) {
        if (payload.purpose !== 'complete-profile' || !payload.sub) throw new AuthenticationInvalidCreateProfileTokenException();
        return payload;
    }
}
