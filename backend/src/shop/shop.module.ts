import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { PartsModule } from '../parts/parts.module';
import { RepairServicesModule } from '../repair-services/repair-services.module';
import { ShopController } from './shop.controller';

@Module({
  imports: [CategoriesModule, PartsModule, RepairServicesModule],
  controllers: [ShopController],
})
export class ShopModule {}
