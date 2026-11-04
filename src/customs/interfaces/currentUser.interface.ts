import { IAccessTokenPayload } from './accessTokenPayload.interface';

export interface ICurrentUser {
  id: IAccessTokenPayload['sub'];
  userRole: IAccessTokenPayload['userRole'];
  userType: IAccessTokenPayload['userType'];
}
