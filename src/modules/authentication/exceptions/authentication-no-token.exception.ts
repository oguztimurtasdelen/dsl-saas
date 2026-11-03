import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationNoTokenException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.NO_TOKEN.code,
      AuthenticationErrors.NO_TOKEN.message,
      HttpStatus.UNAUTHORIZED,
    );
  }
}
