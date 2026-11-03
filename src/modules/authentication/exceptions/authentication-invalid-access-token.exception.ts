import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationInvalidAccessTokenException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.INVALID_ACCESS_TOKEN.code,
      AuthenticationErrors.INVALID_ACCESS_TOKEN.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
