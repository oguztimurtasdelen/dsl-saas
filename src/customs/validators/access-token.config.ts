import { AuthenticationAccessTokenSecretMissingException } from 'src/modules/authentication/exceptions/authentication-access-token-secret-missing.exception';
export function accessTokenSecret(): string {
  const secret = process.env.JWT_ACCESS_TOKEN_SECRET_KEY;

  if (!secret) {
    throw new AuthenticationAccessTokenSecretMissingException();
  }
  
  return secret;
}
