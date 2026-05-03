import { Body, Controller, Get, Param, ParseIntPipe, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpsertOperatingHoursDto } from './dto/upsert-operating-hours.dto';
import { OperatingHoursService } from './operating-hours.service';

@ApiTags('admin-operating-hours')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/operating-hours')
export class AdminOperatingHoursController {
  constructor(private readonly hours: OperatingHoursService) {}

  @Get()
  @ApiOperation({ summary: 'List operating hours (Sun=0 .. Sat=6, UTC wall-clock)' })
  findAll() {
    return this.hours.findAll();
  }

  @Get(':dayOfWeek')
  @ApiOperation({ summary: 'Get one day' })
  findOne(@Param('dayOfWeek', ParseIntPipe) dayOfWeek: number) {
    return this.hours.findOneByDay(dayOfWeek);
  }

  @Put()
  @ApiOperation({ summary: 'Upsert hours for a weekday' })
  upsert(@Body() dto: UpsertOperatingHoursDto) {
    return this.hours.upsertDay(dto);
  }
}
