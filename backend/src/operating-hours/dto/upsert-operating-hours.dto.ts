import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class UpsertOperatingHoursDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isClosed?: boolean;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional()
  @ValidateIf((_, v) => v != null)
  @Matches(/^\d{2}:\d{2}$/)
  openTime?: string | null;

  @ApiPropertyOptional({ example: '17:00' })
  @IsOptional()
  @ValidateIf((_, v) => v != null)
  @Matches(/^\d{2}:\d{2}$/)
  closeTime?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((_, v) => v != null)
  @Matches(/^\d{2}:\d{2}$/)
  breakStart?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((_, v) => v != null)
  @Matches(/^\d{2}:\d{2}$/)
  breakEnd?: string | null;
}
