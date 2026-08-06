import { Body, Controller, Delete, Param, ParseIntPipe, Post } from '@nestjs/common';
import { HashtagService } from './hashtag.service';
import { CreateHashTag } from './dtos/create-hashtag.dto';

@Controller('hashtag')
export class HashtagController {
    constructor(private readonly hashtagService:HashtagService){}

    @Post()
    public CreateHashTag(@Body() createHashTagDto:CreateHashTag){
        return this.hashtagService.createHashTag(createHashTagDto);
    }

    @Delete(':id')
    public DeleteHashTag(@Param('id',ParseIntPipe) id:number){
        return this.hashtagService.deleteHashTag(id);
    }

    @Delete('soft-delete/:id')
    public softDeleteHashTag(@Param('id',ParseIntPipe) id:number){
        console.log("here")
        return this.hashtagService.softDeleteHashTag(id);
    }
}
