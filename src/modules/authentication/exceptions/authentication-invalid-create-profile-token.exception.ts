import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationInvalidCreateProfileTokenException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.INVALID_TOKEN.code,
      AuthenticationErrors.INVALID_TOKEN.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
