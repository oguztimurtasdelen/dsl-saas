import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationSessionUserNotFoundException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.SESSION_USER_NOT_FOUND.code,
      AuthenticationErrors.SESSION_USER_NOT_FOUND.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
