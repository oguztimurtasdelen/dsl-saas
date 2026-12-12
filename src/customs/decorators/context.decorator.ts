import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAccessTokenPayload } from '../interfaces/accessTokenPayload.interface';

export interface RequestContext extends Readonly<Pick<IAccessTokenPayload, 'profileId' | 'userRole' | 'userType'>> {
  readonly userId: IAccessTokenPayload['sub'];
}

export const Context = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestContext => {
    const { sub, profileId, userRole, userType } = ctx.switchToHttp()
      .getRequest<{ user: IAccessTokenPayload }>().user;

    return { profileId, userId: sub, userRole, userType };
  },
);
