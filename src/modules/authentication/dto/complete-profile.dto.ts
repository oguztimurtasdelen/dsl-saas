import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CompleteProfileDto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9._-]+$/)
  nickname: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}
