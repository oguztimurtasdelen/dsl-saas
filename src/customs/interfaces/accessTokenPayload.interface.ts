export interface IAccessTokenPayload {
  sub: string; // Subject: user._id
  userRole: string;
  userType: string;
  profileId: string;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
  jti?: string;
}
