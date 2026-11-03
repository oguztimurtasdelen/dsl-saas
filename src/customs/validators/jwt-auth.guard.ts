import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppException } from '../exceptions/app.exception';
import { AuthenticationNoTokenException } from 'src/modules/authentication/exceptions/authentication-no-token.exception';
import { AuthenticationUnauthorizedException } from 'src/modules/authentication/exceptions/authentication-unauthorized.exception';
import { AuthenticationAccessTokenExpiredException } from 'src/modules/authentication/exceptions/authentication-access-token-expired.exception';
import { AuthenticationInvalidAccessTokenException } from 'src/modules/authentication/exceptions/authentication-invalid-access-token.exception';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt-access') {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new AuthenticationNoTokenException();
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    if (err instanceof AppException) throw err;
    if (err || !user) {
      if (info?.name === 'TokenExpiredError') throw new AuthenticationAccessTokenExpiredException();
      if (info?.name === 'JsonWebTokenError') throw new AuthenticationInvalidAccessTokenException();
      throw new AuthenticationUnauthorizedException();
    }
    return user;
  }
}

