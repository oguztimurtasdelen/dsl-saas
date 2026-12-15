import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { isMongoId } from 'class-validator';
import { InvalidMongoIdException } from '../../../customs/exceptions/invalid-mongo-id.exception';
import type { IAccessTokenPayload } from '../../../customs/interfaces/accessTokenPayload.interface';
import { AuthenticationUnauthorizedException } from '../../authentication/exceptions/authentication-unauthorized.exception';
import { ProfileOwnershipRequiredException } from '../exceptions/profile-ownership-required.exception';

@Injectable()
export class ProfileOwnershipGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user, params } = context.switchToHttp().getRequest<{
      user?: IAccessTokenPayload;
      params: { id?: string };
    }>();

    const profileId = user?.profileId;
    if (typeof profileId !== 'string' || !isMongoId(profileId)) {
      throw new AuthenticationUnauthorizedException();
    }

    const { id } = params;
    if (typeof id !== 'string' || !isMongoId(id)) {
      throw new InvalidMongoIdException('id');
    }

    if (id.toLowerCase() !== profileId.toLowerCase()) {
      throw new ProfileOwnershipRequiredException();
    }

    return true;
  }
}
