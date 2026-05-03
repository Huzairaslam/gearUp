import { Type } from 'class-transformer';
import { IsInt, IsPositive, IsString, MaxLength, Min } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @MaxLength(200)
  name!: string;

  @Type(() => Number)
  @IsPositive()
  totalHours!: number;

  @Type(() => Number)
  @IsPositive()
  laborCharges!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  mechanicsRequired!: number;
}
