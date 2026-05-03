import { Module } from '@nestjs/common';
import { AdminMechanicSettingsController } from './admin-mechanic-settings.controller';
import { MechanicSettingsService } from './mechanic-settings.service';

@Module({
  providers: [MechanicSettingsService],
  controllers: [AdminMechanicSettingsController],
  exports: [MechanicSettingsService],
})
export class MechanicSettingsModule {}
