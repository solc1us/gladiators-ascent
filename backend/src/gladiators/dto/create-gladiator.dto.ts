import { Transform } from 'class-transformer';
import { IsIn, IsString, MinLength } from 'class-validator';

export class CreateGladiatorDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(3)
  name: string;

  @IsIn(['Balanced', 'Heavy', 'Agile'])
  style: string;
}
