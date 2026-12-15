import { Controller, Get, Post, Body, Put, Param, Delete, Query } from '@nestjs/common';
import { MongoIdPipe } from '../../customs/pipes/mongo-id.pipe';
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
  findAll(
    @Context() context: RequestContext,
    @Query() query: GetTrainingsQueryDto,
  ): Promise<GetTrainingsQueryReturnDto> {
    return this.trainingService.findAll(query, context);
  }

  @Get('available-traininglevels')
  findAvailableTrainingLevelsByTrainingType(
    @Context() context: RequestContext,
    @Query() query: GetAvailableTrainingLevelsQueryDto,
  ): Promise<GetAvailableTrainingLevelsQueryReturnDto[]> {
    return this.trainingService.findAvailableTrainingLevelsByTrainingType(query, context);
  }

  @Get(':id')
  findOne(
    @Context() context: RequestContext,
    @Param('id', MongoIdPipe) id: string,
  ): Promise<Training> {
    return this.trainingService.findOne(id, context);
  }

  @Post()
  create(
    @Context() context: RequestContext,
    @Body() createTrainingDto: CreateTrainingDto,
  ): Promise<Training> {
    return this.trainingService.create(createTrainingDto, context);
  }

  @Put(':id')
  update(
    @Context() context: RequestContext,
    @Param('id', MongoIdPipe) id: string,
    @Body() updateTrainingDto: UpdateTrainingDto,
  ): Promise<Training> {
    return this.trainingService.update(id, updateTrainingDto, context);
  }

  @Delete(':id')
  remove(
    @Context() context: RequestContext,
    @Param('id', MongoIdPipe) id: string,
  ): Promise<Training> {
    return this.trainingService.remove(id, context);
  }
}
