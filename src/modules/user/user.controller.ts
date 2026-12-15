import { Controller, Get, Post, Body, Put, Param, Delete, HttpException, Query, UseGuards } from '@nestjs/common';
import { UserOwnershipGuard } from './guards/user-ownership.guard';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ProfileService } from '../profile/profile.service';
import { User } from './user.schema';
import { identity } from 'node_modules/rxjs/dist/types';
import { Profile } from '../profile/profile.schema';
import { GetUsersQueryReturnDto } from './dto/get-users-query-return.dto';
import { GetUsersQueryDto } from './dto/get-users-query.dto';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly profileService: ProfileService,
  ) {}

  @Get()
  async findAll(
    @Query() query: GetUsersQueryDto
  ): Promise<GetUsersQueryReturnDto> {
    return await this.userService.findAll(query);
  }

  @Get(':id')
  @UseGuards(UserOwnershipGuard)
  async findOne(
    @Param('id') id: string,
  ): Promise<User> {
    return await this.userService.findOne(id);
  }

  @Put(':id')
  @UseGuards(UserOwnershipGuard)
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<User> {
    return await this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(UserOwnershipGuard)
  async remove(
    @Param('id') id: string
  ) {
    const profile: Profile = await this.profileService.removeByUserId(id);
    const user: User = await this.userService.remove(id);
    
    return user ? { success: true, message: 'User and related profile deleted successfully.' } : { success: false, message: 'User not found.' };
  }
}
