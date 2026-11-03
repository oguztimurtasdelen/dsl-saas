import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationRefreshTokenMissingException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.REFRESH_TOKEN_MISSING.code,
      AuthenticationErrors.REFRESH_TOKEN_MISSING.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
