import type { RequestContext } from '../../customs/decorators/context.decorator';
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { TrainingRepository } from './training.repository';
import { TrainingNotFoundException } from './exceptions/training-not-found.exception';
import { TrainingService } from './training.service';
import { Training } from './training.schema';
import { TrainingLevelService } from '../training-level/training-level.service';
import { UpdateTrainingDto } from './dto/update-training.dto';
import { CreateTrainingDto } from './dto/create-training.dto';
import { TrainingFactory } from './factory/training.factory';
import { TrainingTypeEnum } from './enums/trainingType.enum';
import { TrainingStatusEnum } from './enums/trainingStatus.enum';

describe('TrainingService', () => {
  let service: TrainingService;
  const context: RequestContext = {
    userId: new Types.ObjectId().toString(),
    profileId: new Types.ObjectId().toString(),
    userRole: 'USER',
    userType: 'PLAYER',
  };
  let trainingModel: Record<string, jest.Mock>;
  let trainingLevelService: { findByTrainingTypeAndLevel: jest.Mock };

  beforeEach(async () => {
    const noMatch = { exec: async () => null };
    trainingModel = {
      create: jest.fn(),
      findOne: jest.fn().mockReturnValue(noMatch),
      findOneAndUpdate: jest.fn().mockReturnValue(noMatch),
      findOneAndDelete: jest.fn().mockReturnValue(noMatch),
    };
    jest.spyOn(TrainingFactory, 'get').mockReturnValue({
      getHandlerName: jest.fn(),
      validateTrainingProgram: jest.fn(),
      validateTrainingResult: jest.fn(),
      calculateResult: jest.fn(),
    });

    trainingLevelService = { findByTrainingTypeAndLevel: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrainingService,
        TrainingRepository,
        { provide: getModelToken(Training.name), useValue: trainingModel },
        { provide: TrainingLevelService, useValue: trainingLevelService },
      ],
    }).compile();

    service = module.get<TrainingService>(TrainingService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should resolve trainingProgram from training level when level is provided and program is empty', async () => {
    const resolvedProgram = [{ type: TrainingTypeEnum.REFLEX, sequence: [] }];
    trainingLevelService.findByTrainingTypeAndLevel.mockResolvedValue({
      trainingProgram: resolvedProgram,
    });
    trainingModel.create.mockResolvedValue({ _id: new Types.ObjectId() });

    const dto = {
      device: new Types.ObjectId(),
      trainingType: TrainingTypeEnum.REFLEX,
      trainingStatus: TrainingStatusEnum.STARTED,
      trainingLevel: 2,
      trainingProgram: undefined,
      trainingResult: undefined,
    } satisfies CreateTrainingDto;

    await service.create(dto, context);

    expect(trainingLevelService.findByTrainingTypeAndLevel).toHaveBeenCalledWith(TrainingTypeEnum.REFLEX, 2);
    expect(trainingModel.create).toHaveBeenCalledWith(expect.objectContaining({ trainingProgram: resolvedProgram, profile: context.profileId }));
  });

  it('scopes reads and writes to the session profile and hides unmatched records', async () => {
    const id = new Types.ObjectId().toString();
    const filter = { _id: id, profile: context.profileId };
    const update = Object.assign(new UpdateTrainingDto(), {
      trainingType: TrainingTypeEnum.REFLEX,
      profile: new Types.ObjectId(),
      _id: new Types.ObjectId(),
    });

    await expect(service.findOne(id, context)).rejects.toThrow(TrainingNotFoundException);
    await expect(service.update(id, update, context)).rejects.toThrow(TrainingNotFoundException);
    await expect(service.remove(id, context)).rejects.toThrow(TrainingNotFoundException);

    expect(trainingModel.findOne).toHaveBeenCalledWith(filter);
    expect(trainingModel.findOneAndDelete).toHaveBeenCalledWith(filter);
    const [updateFilter, changes] = trainingModel.findOneAndUpdate.mock.calls[0];
    expect(updateFilter).toEqual(filter);
    expect(changes.$set).not.toHaveProperty('profile');
    expect(changes.$set).not.toHaveProperty('_id');
  });
});
