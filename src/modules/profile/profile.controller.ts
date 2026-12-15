import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ProfileOwnershipGuard } from './guards/profile-ownership.guard';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './profile.schema';
import { GetProfilesQueryDto } from './dto/get-profiles-query.dto';
import { GetProfilesQueryReturnDto } from './dto/get-profiles-query-return.dto';


@Controller('profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService
  ) {}

  @Get()
  // Guard for second control will be here by using Context
  async findAll(
    @Query() query: GetProfilesQueryDto
  ): Promise<GetProfilesQueryReturnDto> {
    return this.profileService.findAll(query);
  }
  
  @Get(':id')
  @UseGuards(ProfileOwnershipGuard)
  async findOne(
    @Param('id') id: string
  ): Promise<Profile> {
    return await this.profileService.findOne(id);
  }

  // This function will be called before exactly sign in, we need to define another JWT token and change the guard mechanism. - USER ID second control guard.
  @Post()
  async create(
    @Body() createProfileDto: CreateProfileDto
  ): Promise<Profile> {
    return await this.profileService.createProfile(createProfileDto);
  }

  @Put(':id')
  @UseGuards(ProfileOwnershipGuard)
  async update(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto
  ): Promise<Profile> {
    return await this.profileService.update(id, updateProfileDto);
  }

  @Delete(':id')
  @UseGuards(ProfileOwnershipGuard)
  async remove(
    @Param('id') id: string
  ): Promise<Profile> {
    const profile = await this.profileService.remove(id);
    return profile;
  }
}
