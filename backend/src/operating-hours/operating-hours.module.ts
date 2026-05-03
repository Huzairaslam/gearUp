import { Module } from '@nestjs/common';
import { AdminOperatingHoursController } from './admin-operating-hours.controller';
import { OperatingHoursService } from './operating-hours.service';

@Module({
  providers: [OperatingHoursService],
  controllers: [AdminOperatingHoursController],
  exports: [OperatingHoursService],
})
export class OperatingHoursModule {}
