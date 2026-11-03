import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationCreateProfileTokenExpiredException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.TOKEN_EXPIRED.code,
      AuthenticationErrors.TOKEN_EXPIRED.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
