import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationInvalidRefreshTokenException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.INVALID_REFRESH_TOKEN.code,
      AuthenticationErrors.INVALID_REFRESH_TOKEN.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
