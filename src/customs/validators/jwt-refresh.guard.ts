import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticationService } from '../../modules/authentication/authentication.service';
import { AuthenticationRefreshTokenMissingException } from '../../modules/authentication/exceptions/authentication-refresh-token-missing.exception';
import { IAccessTokenPayload } from '../interfaces/accessTokenPayload.interface';

@Injectable()
export class JwtRefreshGuard implements CanActivate {
  constructor(private readonly authenticationService: AuthenticationService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user: IAccessTokenPayload }>();
    const token = request.cookies?.refreshToken;
    if (!token) throw new AuthenticationRefreshTokenMissingException();

    request.user = this.authenticationService.verifyRefreshToken(token);
    return true;
  }
}
