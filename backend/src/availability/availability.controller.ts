import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsISO8601, IsOptional, IsString, Max, Min } from 'class-validator';
import { SchedulingService } from './scheduling.service';

class SlotsQueryDto {
  @IsString()
  partId!: string;

  @IsString()
  serviceId!: string;

  @IsISO8601()
  from!: string;

  @IsISO8601()
  to!: string;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(200)
  limit?: number;
}

@ApiTags('availability')
@Controller('availability')
export class AvailabilityController {
  constructor(private readonly scheduling: SchedulingService) {}

  @Get('slots')
  @ApiOperation({ summary: 'List available booking start times (UTC)' })
  async slots(@Query() q: SlotsQueryDto) {
    const from = new Date(q.from);
    const to = new Date(q.to);
    const starts = await this.scheduling.findAvailableSlots({
      partId: q.partId,
      serviceId: q.serviceId,
      from,
      to,
      limit: q.limit,
    });
    return { slots: starts.map((d) => d.toISOString()) };
  }
}
