import { IsEnum, IsNotEmpty } from "class-validator";
import { TrainingTypeEnum } from "../enums/trainingType.enum";

export class GetAvailableTrainingLevelsQueryDto {
    @IsNotEmpty({message: 'Training type is required'})
    @IsEnum(TrainingTypeEnum, {message: 'Training type is not valid'})
    trainingType: TrainingTypeEnum;
}