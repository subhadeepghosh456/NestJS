import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { TweetService } from './tweet.service';
import { CreateTweetDto } from './dtos/create-tweet.dto';
import { UpdateTweetDto } from './dtos/updaye-tweet.dto';
import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { ActiveUser } from 'src/auth/decorators/active.user.decoretor';

@Controller('tweet')
export class TweetController {
  constructor(private tweetService: TweetService) {}

  @Get('{/:userId}')
  public GetTweet(@Param('userId', ParseIntPipe) userId: number,
  @Query() paginationQueryDto:PaginationQueryDto) {
    console.log("paginationQueryDto",paginationQueryDto);
    return this.tweetService.getTweets(userId,paginationQueryDto);
  }

  @Post()
  public async CreateTweet(@Body() tweet: CreateTweetDto, @ActiveUser() user) {
    console.log(user);
     return await this.tweetService.createTweet(tweet,user);
  }

  @Patch()
  public UpdateTweet(@Body() tweet: UpdateTweetDto) {
    return this.tweetService.updateTweet(tweet);
  }

  @Delete(':id')
  public DeleteTweet(@Param('id', ParseIntPipe) id: number) {
    return this.tweetService.deleteTweet(id);
  }
}
