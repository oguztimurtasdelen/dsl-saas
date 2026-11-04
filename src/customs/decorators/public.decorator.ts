import { SetMetadata } from '@nestjs/common';
import { AUTH_MODE_KEY } from './auth-mode.decorator';

export const Public = () => SetMetadata(AUTH_MODE_KEY, 'public');
