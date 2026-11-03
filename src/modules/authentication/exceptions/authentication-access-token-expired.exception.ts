import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationAccessTokenExpiredException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.ACCESS_TOKEN_EXPIRED.code,
      AuthenticationErrors.ACCESS_TOKEN_EXPIRED.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
