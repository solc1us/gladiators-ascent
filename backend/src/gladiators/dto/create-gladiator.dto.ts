import { IsIn, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { styleNames } from '../../game/balance';
import { identityAge, identityTextLimits as limits, storableText, temperaments, TrimText } from '../character-identity';

export class CreateGladiatorDto {
  @TrimText()
  @IsString()
  @Length(limits.name.min, limits.name.max)
  @Matches(storableText)
  name: string;

  @TrimText()
  @IsIn(styleNames)
  style: string;

  @TrimText(true)
  @IsOptional()
  @IsString()
  @MaxLength(limits.epithet.max)
  @Matches(storableText)
  epithet?: string | null;

  @IsOptional()
  @IsInt()
  @Min(identityAge.min)
  @Max(identityAge.max)
  age?: number | null;

  @TrimText(true)
  @IsOptional()
  @IsString()
  @MaxLength(limits.origin.max)
  @Matches(storableText)
  origin?: string | null;

  @TrimText(true)
  @IsOptional()
  @IsIn(temperaments)
  temperament?: string | null;

  @TrimText(true)
  @IsOptional()
  @IsString()
  @MaxLength(limits.motivation.max)
  @Matches(storableText)
  motivation?: string | null;

  @TrimText(true)
  @IsOptional()
  @IsString()
  @MaxLength(limits.backstory.max)
  @Matches(storableText)
  backstory?: string | null;
}
