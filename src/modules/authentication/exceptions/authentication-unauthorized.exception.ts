import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationUnauthorizedException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.UNAUTHORIZED.code,
      AuthenticationErrors.UNAUTHORIZED.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
