import { HttpStatus } from '@nestjs/common';
import { AppException } from 'src/customs/exceptions/app.exception';
import { ProfileErrors } from '../constants/profile-error';

export class ProfileOwnershipRequiredException extends AppException {
    constructor() {
        super(
            ProfileErrors.OWNERSHIP_REQUIRED.code,
            ProfileErrors.OWNERSHIP_REQUIRED.message,
            HttpStatus.FORBIDDEN
        );
    }
}
