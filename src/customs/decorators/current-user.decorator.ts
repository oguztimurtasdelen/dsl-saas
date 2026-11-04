import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAccessTokenPayload } from '../interfaces/accessTokenPayload.interface';
import { ICurrentUser } from '../interfaces/currentUser.interface';

// Returns user claims from the JWT payload populated by JwtAuthGuard.
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): ICurrentUser => {
    const { sub, userRole, userType } = ctx.switchToHttp()
      .getRequest<{ user: IAccessTokenPayload }>().user;

    return { id: sub, userRole, userType };
  },
);
