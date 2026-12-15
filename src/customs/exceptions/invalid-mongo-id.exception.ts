import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class InvalidMongoIdException extends AppException {
  constructor(parameter: string) {
    super('VALIDATION_ERROR', 'Validation failed', HttpStatus.BAD_REQUEST, [
      `${parameter} must be a valid MongoDB ObjectId`,
    ]);
  }
}
