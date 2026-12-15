import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { UserErrors } from '../constants/user-error';

export class UserOwnershipRequiredException extends AppException {
    constructor() {
        super(
            UserErrors.OWNERSHIP_REQUIRED.code,
            UserErrors.OWNERSHIP_REQUIRED.message,
            HttpStatus.FORBIDDEN
        );
    }
}
