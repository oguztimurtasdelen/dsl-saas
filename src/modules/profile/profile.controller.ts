import { Controller, Get, Post, Body, Put, Param, Delete, Query } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './profile.schema';
import { GetProfilesQueryDto } from './dto/get-profiles-query.dto';
import { GetProfilesQueryReturnDto } from './dto/get-profiles-query-return.dto';


@Controller('profile')
export class ProfileController {
  constructor(private readonly userprofileService: ProfileService) {}

  @Get()
  // Guard for second control will be here by using CurrentProfileID
  async findAll(@Query() query: GetProfilesQueryDto): Promise<GetProfilesQueryReturnDto> {
    return this.userprofileService.findAll(query);
  }
  
  // Guard for second control will be here by using CurrentProfileID + JWT GUARD
  @Get(':profileId')
  async findOne(@Param('profileId') id: string): Promise<Profile> {
    return await this.userprofileService.findOne(id);
  }

  // This function will be called before exactly sign in, we need to define another JWT token and change the guard mechanism. - USER ID second control guard.
  @Post()
  async create(@Body() createProfileDto: CreateProfileDto): Promise<Profile> {
    return await this.userprofileService.createProfile(createProfileDto);
  }

  // Guard for second control will be here by using CurrentProfileID + JWT GUARD
  @Put(':profileId')
  async update(@Param('profileId') id: string, @Body() updateProfileDto: UpdateProfileDto): Promise<Profile> {
    return await this.userprofileService.update(id, updateProfileDto);
  }

  // Guard for second control will be here by using CurrentProfileID + JWT GUARD
  @Delete(':profileId')
  async remove(@Param('profileId') id: string): Promise<Profile> {
    return await this.userprofileService.remove(id);
  }
}
