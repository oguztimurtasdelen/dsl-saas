import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppException } from '../exceptions/app.exception';
import { AuthenticationNoTokenException } from 'src/modules/authentication/exceptions/authentication-no-token.exception';
import { AuthenticationUnauthorizedException } from 'src/modules/authentication/exceptions/authentication-unauthorized.exception';
import { AuthenticationCreateProfileTokenExpiredException } from 'src/modules/authentication/exceptions/authentication-create-profile-token-expired.exception';
import { AuthenticationInvalidCreateProfileTokenException } from 'src/modules/authentication/exceptions/authentication-invalid-create-profile-token.exception';

@Injectable()
export class JwtCreateProfileGuard extends AuthGuard('jwt-create-profile') {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new AuthenticationNoTokenException();
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    if (err instanceof AppException) throw err;
    if (err || !user) {
      if (info?.name === 'TokenExpiredError') throw new AuthenticationCreateProfileTokenExpiredException();
      if (info?.name === 'JsonWebTokenError') throw new AuthenticationInvalidCreateProfileTokenException();
      throw new AuthenticationUnauthorizedException();
    }
    return user;
  }
}

