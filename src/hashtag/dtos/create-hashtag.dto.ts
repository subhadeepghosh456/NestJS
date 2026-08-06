import { IsNotEmpty, IsString } from 'class-validator';

export class CreateHashTag {
  @IsNotEmpty()
  @IsString()
  name!: string;
}
