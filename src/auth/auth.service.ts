import { forwardRef, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from 'src/users/dtos/create-user.dto';
// import { UserModule } from 'src/users/users.module';
import { UsersService } from 'src/users/users.service';
import { LoginDto } from './dto/login.dto';
import { HashingProvider } from './provider/hashing.provider';
import authConfig from './config/auth.config';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,

    private readonly hashingProvider: HashingProvider,

    @Inject(authConfig.KEY)
    private readonly authConfiguration:ConfigType<typeof authConfig>,
    private readonly jwtService:JwtService
  ) {}
  async login(loginDto: LoginDto) {
    let user = await this.usersService.findUserByUserName(loginDto.username);

    let isEqual: boolean = false;

    isEqual = await this.hashingProvider.comparePassword(
      loginDto.password,
      user.password,
    );

    if(!isEqual){
      throw new UnauthorizedException("Incorrect Password");

    }

    const token =await this.jwtService.signAsync({
      sub:user.id,
      email:user.email
    },{
      secret:this.authConfiguration.secret,
      expiresIn:this.authConfiguration.expiresIn,
      audience:this.authConfiguration.audience,
      issuer:this.authConfiguration.issuer
    })

     const refreshtoken =await this.jwtService.signAsync({
      sub:user.id
    },{
      secret:this.authConfiguration.secret,
      expiresIn:this.authConfiguration.refreshTokenExpiresIn,
      audience:this.authConfiguration.audience,
      issuer:this.authConfiguration.issuer
    })

    return{
      token:token
    };
  }

  async signup(createUserDto: CreateUserDto) {
    return await this.usersService.createUser(createUserDto);
  }
}
