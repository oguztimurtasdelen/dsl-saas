import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { isMongoId } from 'class-validator';
import { InvalidMongoIdException } from '../../../customs/exceptions/invalid-mongo-id.exception';
import type { IAccessTokenPayload } from '../../../customs/interfaces/accessTokenPayload.interface';
import { AuthenticationUnauthorizedException } from '../../authentication/exceptions/authentication-unauthorized.exception';
import { UserOwnershipRequiredException } from '../exceptions/user-ownership-required.exception';

@Injectable()
export class UserOwnershipGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user, params } = context.switchToHttp().getRequest<{
      user?: IAccessTokenPayload;
      params: { id?: string };
    }>();

    const userId = user?.sub;
    if (typeof userId !== 'string' || !isMongoId(userId)) {
      throw new AuthenticationUnauthorizedException();
    }

    const { id } = params;
    if (typeof id !== 'string' || !isMongoId(id)) {
      throw new InvalidMongoIdException('id');
    }

    if (id.toLowerCase() !== userId.toLowerCase()) {
      throw new UserOwnershipRequiredException();
    }

    return true;
  }
}
