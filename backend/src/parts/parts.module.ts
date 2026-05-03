import { Module } from '@nestjs/common';
import { AdminPartsController } from './admin-parts.controller';
import { PartsService } from './parts.service';

@Module({
  providers: [PartsService],
  controllers: [AdminPartsController],
  exports: [PartsService],
})
export class PartsModule {}
