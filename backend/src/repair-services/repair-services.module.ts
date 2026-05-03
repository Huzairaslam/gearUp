import { Module } from '@nestjs/common';
import { AdminRepairServicesController } from './admin-repair-services.controller';
import { RepairServicesService } from './repair-services.service';

@Module({
  providers: [RepairServicesService],
  controllers: [AdminRepairServicesController],
  exports: [RepairServicesService],
})
export class RepairServicesModule {}
