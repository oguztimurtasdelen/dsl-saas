import { Controller, Get, Post, Body, Put, Param, Delete, Query, HttpException } from '@nestjs/common';
import { TrainingService } from './training.service';
import { CreateTrainingDto } from './dto/create-training.dto';
import { UpdateTrainingDto } from './dto/update-training.dto';
import { Context, RequestContext } from '../../customs/decorators/context.decorator';
import { Training } from './training.schema';
import { GetTrainingsQueryReturnDto } from './dto/get-trainings-query-return.dto';
import { GetTrainingsQueryDto } from './dto/get-trainings-query.dto';
import { GetAvailableTrainingLevelsQueryDto } from './dto/get-available-training-levels-query.dto';
import { GetAvailableTrainingLevelsQueryReturnDto } from './dto/get-available-training-levels-query-return.dto';


@Controller('training')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  @Get()
  findAll(@Context() context: RequestContext, @Query() query: GetTrainingsQueryDto): Promise<GetTrainingsQueryReturnDto> {
    //Make sure profile has provided
    query.profile = context.profileId;
    return this.trainingService.findAll(query);
  }

  @Get('available-traininglevels')
  findAvailableTrainingLevelsByTrainingType(@Query() query: GetAvailableTrainingLevelsQueryDto): Promise<GetAvailableTrainingLevelsQueryReturnDto[]> {
    return this.trainingService.findAvailableTrainingLevelsByTrainingType(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Training> {
    return this.trainingService.findOne(id);
  }

  @Post()
  create(@Body() createTrainingDto: CreateTrainingDto): Promise<Training> {
    return this.trainingService.create(createTrainingDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateTrainingDto: UpdateTrainingDto): Promise<Training> {
    return this.trainingService.update(id, updateTrainingDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<Training> {
    return this.trainingService.remove(id);
  }
}
