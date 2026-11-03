import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { AuthenticationErrors } from '../constants/authentication-error';

export class AuthenticationAccessTokenSecretMissingException extends AppException {
  constructor() {
    super(
      AuthenticationErrors.ACCESS_TOKEN_SECRET_MISSING.code,
      AuthenticationErrors.ACCESS_TOKEN_SECRET_MISSING.message,
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
