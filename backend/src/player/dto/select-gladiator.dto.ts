import { IsInt, Max, Min } from 'class-validator';

export class SelectGladiatorDto {
  @IsInt()
  @Min(1)
  @Max(2147483647)
  gladiatorId: number;
}
