import {
  ConflictException,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  RequestTimeoutException,
} from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dtos/create-user.dto';
import { Profile } from 'src/profile/profile.entity';

export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  async getAllUsers() {
    try {
      return await this.userRepository.find({
        relations: {
          profile: true,
        },
      });
    } catch (error) {
      throw new RequestTimeoutException(
        'An error occurred while fetching users',
        {
          description: 'Could not connect to Database',
        },
      );
    }
  }

  // public async createUser(userDto: CreateUserDto) {
  //   const user = await this.userRepository.findOne({
  //     where: { email: userDto.email },
  //   });

  //   if (user) {
  //     return 'The user with the give email already exist';
  //   }

  //   let newUser:User  = this.userRepository.create(userDto);
  //   newUser = await this.userRepository.save(newUser);
  //   return newUser;
  // }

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
        password: userDto.password,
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
}
