import { IsBoolean, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, MinLength, minLength } from "class-validator";
import { CreateProfileDto } from "src/profile/dtos/create-profile.dto";

export class CreateUserDto {

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsNotEmpty()
  @MaxLength(24)
  username!: string;

  @IsString({message:'Password should be a string value'})
  @MinLength(8,{message:'Password should have minimum of 2 characters'})
  @IsNotEmpty()
  password!:string;

  @IsOptional()
  profile!:CreateProfileDto | null
}
