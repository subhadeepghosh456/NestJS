import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { AuthorizeGuard } from 'src/auth/guards/authorize.guard';


@Controller('users')
// @UseGuards(AuthorizeGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getUsers(@Query() pageQueryDto:PaginationQueryDto) {
    // const usersService = new UsersService();
    return this.usersService.getAllUsers(pageQueryDto);
  }

  
  @Get(':id')
  getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.FindUserById(id);
  }

  // @Post()
  // createUser(@Body() user: CreateUserDto) {
  //   return this.usersService.createUser(user);
  // }

  @Delete(":id")
  deleteUser(@Param('id',ParseIntPipe) id:number){
    console.log("Here")
    return this.usersService.deleteUser(id);
  }
}
