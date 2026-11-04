import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAccessTokenPayload } from '../interfaces/accessTokenPayload.interface';

// Returns the profile ID from the JWT payload populated by JwtAuthGuard.
export const CurrentProfileID = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<{ user: IAccessTokenPayload }>();
    return request.user.profileId;
  },
);
