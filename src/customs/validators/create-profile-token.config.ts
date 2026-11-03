import { createHmac } from 'node:crypto';
import { accessTokenSecret } from './access-token.config';

export function createProfileTokenSecret(): string {
  if (process.env.JWT_CREATEPROFILE_TOKEN_SECRET_KEY) {
    return process.env.JWT_CREATEPROFILE_TOKEN_SECRET_KEY;
  }

  // Domain-separated signing key when no dedicated onboarding secret is configured.
  return createHmac('sha256', accessTokenSecret()).update('dsl-saas:complete-profile').digest('hex');
}
