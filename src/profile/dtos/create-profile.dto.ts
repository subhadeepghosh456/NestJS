import {
  IsDate,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateProfileDto {
  @IsString({ message: 'First name should be a string value' })
  @IsOptional()
  @MinLength(2, { message: 'First Name should have minimum of 2 characters' })
  @MaxLength(100)
  firstName?: string;

  @IsString({ message: 'Last name should be a string value' })
  @IsOptional()
  @MinLength(2, { message: 'Last Name should have minimum of 2 characters' })
  @MaxLength(100)
  lastName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  gender?: string;

  @IsDate()
  @IsOptional()
  dateOfBirth?: Date;

  @IsString()
  @IsOptional()
  bio?: string;

  @IsString()
  @IsOptional()
  profileImage?: string;
}
