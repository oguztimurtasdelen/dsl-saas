import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationRefreshTokenExpiredException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.REFRESH_TOKEN_EXPIRED.code,
      AuthenticationErrors.REFRESH_TOKEN_EXPIRED.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
