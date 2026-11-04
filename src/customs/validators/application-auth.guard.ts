import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AUTH_MODE_KEY, AuthenticationMode } from '../decorators/auth-mode.decorator';
import { AuthenticationUnauthorizedException } from '../../modules/authentication/exceptions/authentication-unauthorized.exception';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtCreateProfileGuard } from './jwt-create-profile.guard';
import { JwtSessionGuard } from './jwt-session.guard';
import { JwtRefreshGuard } from './jwt-refresh.guard';

@Injectable()
export class ApplicationAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessGuard: JwtAuthGuard,
    private readonly createProfileGuard: JwtCreateProfileGuard,
    private readonly sessionGuard: JwtSessionGuard,
    private readonly refreshGuard: JwtRefreshGuard,
  ) {}

  canActivate(context: ExecutionContext): ReturnType<CanActivate['canActivate']> {
    const mode = this.reflector.getAllAndOverride<AuthenticationMode>(AUTH_MODE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]) ?? 'access';

    switch (mode) {
      case 'public': return true;
      case 'access': return this.accessGuard.canActivate(context);
      case 'complete-profile': return this.createProfileGuard.canActivate(context);
      case 'session': return this.sessionGuard.canActivate(context);
      case 'refresh': return this.refreshGuard.canActivate(context);
      default: throw new AuthenticationUnauthorizedException();
    }
  }
}
