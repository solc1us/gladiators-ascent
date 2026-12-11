import { IsString, Length } from 'class-validator';
import { TrimText } from '../../gladiators/character-identity';

export class GenerateGladiatorDto {
  @TrimText()
  @IsString()
  @Length(10, 1000)
  description: string;
}
