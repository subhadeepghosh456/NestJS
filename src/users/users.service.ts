import {
  ConflictException,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  RequestTimeoutException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dtos/create-user.dto';
import { Profile } from 'src/profile/profile.entity';
import { PaginationProvider } from 'src/common/pagination/pagination.provider';
import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { Paginated } from 'src/common/pagination/paginater.interface';
import { HashingProvider } from 'src/auth/provider/hashing.provider';

export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly paginationProvider: PaginationProvider,
    @Inject(forwardRef(() => HashingProvider))
    private readonly hashingProvider: HashingProvider,
  ) {}

  async getAllUsers(
    paginationQueryDto: PaginationQueryDto,
  ): Promise<Paginated<User>> {
    try {
      return await this.paginationProvider.paginateQuery(
        paginationQueryDto,
        this.userRepository,
        undefined,
        { profile: true },
      );

      // return await this.userRepository.find({
      //   relations: {
      //     profile: true,
      //   },
      // });
    } catch (error) {
      throw new RequestTimeoutException(
        'An error occurred while fetching users',
        {
          description: 'Could not connect to Database',
        },
      );
    }
  }


  public async createUser(userDto: CreateUserDto) {
    // userDto.profile = userDto.profile ?? {};

    try {
      const existingUser = await this.userRepository.findOne({
        where: [{ email: userDto.email }, { username: userDto.username }],
      });

      if (existingUser) {
        console.log('here');
        throw new ConflictException(
          'User with the given email or username already exists',
        );
      }

      let user = this.userRepository.create({
        username: userDto.username,
        email: userDto.email,
        password: await this.hashingProvider.hashPassword(userDto.password),
        profile: userDto.profile ?? {},
      });

      // user.profile = profile;

      return await this.userRepository.save(user);
    } catch (error: any) {
      throw error;
    }
  }

  async FindUserById(id: number) {
    try {
      const user = await this.userRepository.findOneBy({
        id: id,
      });

      if (!user) {
        throw new HttpException(
          {
            status: HttpStatus.NOT_FOUND,
            error: `User with id ${id} not found`,
            // table: 'users',
          },
          HttpStatus.NOT_FOUND,
          {
            description: `User with id ${id} not found in the users table`,
          },
        );
      }

      return user;
    } catch (error) {
      throw error;
    }
  }

  async deleteUser(id: number) {
    const user = await this.userRepository.findOneBy({
      id: id,
    });

    if (!user) {
      throw new ConflictException(`User with id ${id} not found`);
    }

    await this.userRepository.delete({ id: id });

    return { message: `User with id ${id} deleted successfully` };
  }

  async findUserByUserName(username: string) {
    let user: User | null = null;

    try {
      user = await this.userRepository.findOneBy({ username: username });
    } catch (error) {
      throw new RequestTimeoutException(error, {
        description: 'User with given username could not be found!',
      });
    }

    if (!user) {
      throw new UnauthorizedException('User does not exist!');
    }

    return user;
  }
}
