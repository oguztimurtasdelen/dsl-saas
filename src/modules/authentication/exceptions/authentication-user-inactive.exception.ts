import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationUserInactiveException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.USER_INACTIVE.code,
      AuthenticationErrors.USER_INACTIVE.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
