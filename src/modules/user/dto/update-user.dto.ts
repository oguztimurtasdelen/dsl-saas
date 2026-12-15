import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';
import { Types } from 'mongoose';
import { SignUpDto } from 'src/modules/authentication/dto/signup.dto';

export class UpdateUserDto extends PartialType(SignUpDto) {}