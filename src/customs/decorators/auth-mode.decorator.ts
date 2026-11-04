import { SetMetadata } from '@nestjs/common';

export const AUTH_MODE_KEY = 'auth:mode';
export type AuthenticationMode = 'access' | 'public' | 'complete-profile' | 'session' | 'refresh';

// Method metadata overrides controller metadata; unmarked endpoints require access tokens.
export const AuthMode = (mode: Exclude<AuthenticationMode, 'public'>) =>
  SetMetadata(AUTH_MODE_KEY, mode);
