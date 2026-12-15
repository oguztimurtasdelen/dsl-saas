import type { RequestContext } from '../../customs/decorators/context.decorator';
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Training } from "./training.schema";
import { TrainingMapper } from "./training.mapper";
import { Model, Types } from "mongoose";
import { TrainingType } from "./training.type";
import { GetTrainingsQueryDto } from "./dto/get-trainings-query.dto";
import { TrainingStatusEnum } from "./enums/trainingStatus.enum";

@Injectable()
export class TrainingRepository {
    constructor(
        @InjectModel(Training.name)
        private readonly trainingModel: Model<Training>,
    ) {}

    async findAll(query: GetTrainingsQueryDto, context: RequestContext): Promise<[Training[], number]> {
        const filter = { ...TrainingMapper.getTrainingFilterQuery(query), profile: context.profileId };
        const [trainingList, totalTrainingCount]: [Training[], number] = await Promise.all([
            this.trainingModel
            .find(filter)
            .sort({ createdAt: -1 }) // Sort by creation date (newest first)
            .skip( (query.page - 1) * query.limit)
            .limit(query.limit)
            .exec(),

            this.trainingModel.countDocuments(filter).exec()
        ]);

        return [trainingList, totalTrainingCount];
    }

    async findAllForTrainingLevel(context: RequestContext, trainingType: string): Promise<any[]> {
        const groupedTrainings = await this.trainingModel.aggregate([
            {
                $match: {
                    profile: new Types.ObjectId(context.profileId),
                    trainingType: trainingType,
                    trainingStatus: { $nin: [TrainingStatusEnum.CANCELLED, TrainingStatusEnum.ERROR] }, //Find all but cancelled and error ones
                },
            },
            {
                $sort: {
                    trainingLevel: 1,
                    createdAt: 1,
                },
            },
            {
                $group: {
                    _id: "$trainingLevel",

                    trainings: {
                        $push: {
                            _id: "$_id",
                            trainingStatus: "$trainingStatus",
                            trainingMetrics: "$trainingMetrics",
                            createdAt: "$createdAt",
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    trainingLevel: "$_id",
                    trainings: 1,
                },
            },
            
        ]);

        return groupedTrainings;
    }

    async findOne(id: string, context: RequestContext): Promise<Training | null> {
        return await this.trainingModel.findOne({ _id: id, profile: context.profileId }).exec();
    }

    async create(training: TrainingType, context: RequestContext): Promise<Training> {
        return await this.trainingModel.create({ ...training, profile: context.profileId });
    }

    async update(id: string, training: TrainingType, context: RequestContext): Promise<Training | null> {
        return await this.trainingModel.findOneAndUpdate(
            { _id: id, profile: context.profileId },
            { $set: training },
            {
                new: true,
                runValidators: true
            }
        ).exec();
    }

    async remove(id: string, context: RequestContext): Promise<Training | null> {
        return await this.trainingModel.findOneAndDelete({ _id: id, profile: context.profileId }).exec();
    }
}