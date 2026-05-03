import { Module } from '@nestjs/common';
import { SchedulingService } from './scheduling.service';
import { AvailabilityController } from './availability.controller';

@Module({
  providers: [SchedulingService],
  controllers: [AvailabilityController],
  exports: [SchedulingService],
})
export class AvailabilityModule {}
