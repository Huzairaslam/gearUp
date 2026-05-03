import { MechanicAvailabilityStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateMechanicSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalMechanicsCount?: number;

  @ApiPropertyOptional({ enum: MechanicAvailabilityStatus })
  @IsOptional()
  @IsEnum(MechanicAvailabilityStatus)
  availabilityStatus?: MechanicAvailabilityStatus;
}
