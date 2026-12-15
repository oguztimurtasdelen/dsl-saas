import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';
import { isMongoId } from 'class-validator';
import { InvalidMongoIdException } from '../exceptions/invalid-mongo-id.exception';

@Injectable()
export class MongoIdPipe implements PipeTransform<unknown, string> {
  transform(value: unknown, metadata: ArgumentMetadata): string {
    if (typeof value !== 'string' || !isMongoId(value)) {
      throw new InvalidMongoIdException(metadata.data ?? 'id');
    }

    return value;
  }
}
