import { Transform } from 'class-transformer';
import { IsIn, IsString, MinLength } from 'class-validator';
import { styleNames } from '../../game/balance';

export class CreateGladiatorDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(3)
  name: string;

  @IsIn(styleNames)
  style: string;
}
