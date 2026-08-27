import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateTweetDto{
    @IsString()
    @IsNotEmpty()
    text!:string;


    @IsOptional()
    image?:string;

    // @IsNotEmpty()
    // @IsInt()
    // userId!:number;

    @IsOptional()
    @IsArray()
    @IsInt({each:true})
    hashtags?:number[]
}