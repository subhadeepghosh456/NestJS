import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersService } from 'src/users/users.service';
import { Tweet } from './tweet.entity';
import { Repository } from 'typeorm';
import { CreateTweetDto } from './dtos/create-tweet.dto';
import { HashtagService } from 'src/hashtag/hashtag.service';
import { HashTag } from 'src/hashtag/hashtag.entity';
import { UpdateTweetDto } from './dtos/updaye-tweet.dto';
import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { PaginationProvider } from 'src/common/pagination/pagination.provider';
import { Paginated } from 'src/common/pagination/paginater.interface';
import { ActiveUserType } from 'src/interfaces/active-user-type.interface';

@Injectable()
export class TweetService {
  constructor(
    private readonly usersService: UsersService,
    private readonly hasgTagService: HashtagService,
    @InjectRepository(Tweet)
    private readonly tweetRepository: Repository<Tweet>,
    private readonly paginationProvider: PaginationProvider,
  ) {}

  public async getTweets(
    userId: number,
    pageQueryDto: PaginationQueryDto,
  ): Promise<Paginated<Tweet>> {
    // const { page, limit } = pageQueryDto;
    let user = await this.usersService.FindUserById(userId);

    if (!user) {
      throw new NotFoundException(`User with id ${userId} not found`);
    }
    // return await this.tweetRepository.find({
    // where: { user: { id: userId } },
    // relations: {
    //   user: true,
    //   hashtags: true,
    // },
    // skip: (page - 1) * limit,
    // take: limit,
    // });

    return await this.paginationProvider.paginateQuery(
      pageQueryDto,
      this.tweetRepository,
      { user: { id: userId } },
    );
  }

  // public async CreateTweet(createTweetDto: CreateTweetDto) {
  //   let user = await this.usersService.FindUserById(createTweetDto.userId);
  //   let hashTags;
  //   if (createTweetDto.hashtags) {
  //     hashTags =await this.hasgTagService.findHashTags(createTweetDto.hashtags);
  //   }

  //   if (!user) {
  //     return;
  //   }
  //   let tweet = await this.tweetRepository.create({
  //     ...CreateTweetDto,
  //     hashtags:hashTags,
  //     user: user,
  //   });

  //   return await this.tweetRepository.save(tweet);
  // }

  public async createTweet(
    createTweetDto: CreateTweetDto,
    activeUser: ActiveUserType,
  ) {
    const user = await this.usersService.FindUserById(activeUser.sub);

    if (!user) {
      throw new NotFoundException(`User with id ${activeUser.sub} not found`);
    }

    let hashtags: HashTag[] | undefined;
    if (createTweetDto.hashtags?.length) {
      hashtags = await this.hasgTagService.findHashTags(
        createTweetDto.hashtags,
      );
    }

    if (createTweetDto.hashtags?.length !== hashtags?.length) {
      throw new BadRequestException();
    }

    const { hashtags: _, ...tweetData } = createTweetDto;

    const tweet = this.tweetRepository.create({
      ...tweetData,
      hashtags,
      user,
    });

    return this.tweetRepository.save(tweet);
  }

  async updateTweet(updateTweetDto: UpdateTweetDto) {
    let hashtags = await this.hasgTagService.findHashTags(
      updateTweetDto.hashtags || [],
    );

    let tweet = await this.tweetRepository.findOneBy({
      id: updateTweetDto.id,
    });

    if (!tweet) {
      return;
    }

    tweet.text = updateTweetDto.text || tweet?.text;
    tweet.image = updateTweetDto.image || tweet?.image;
    tweet.hashtags = hashtags;

    return await this.tweetRepository.save(tweet);
  }

  async deleteTweet(id: number) {
    await this.tweetRepository.delete({ id: id });
    return { message: `Tweet with id ${id} deleted successfully` };
  }
}
