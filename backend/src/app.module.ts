import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AvailabilityModule } from './availability/availability.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { CategoriesModule } from './categories/categories.module';
import { MechanicSettingsModule } from './mechanic-settings/mechanic-settings.module';
import { OperatingHoursModule } from './operating-hours/operating-hours.module';
import { PartsModule } from './parts/parts.module';
import { PrismaModule } from './prisma/prisma.module';
import { RepairServicesModule } from './repair-services/repair-services.module';
import { ShopModule } from './shop/shop.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CategoriesModule,
    PartsModule,
    RepairServicesModule,
    OperatingHoursModule,
    MechanicSettingsModule,
    AvailabilityModule,
    BookingsModule,
    ShopModule,
  ],
})
export class AppModule {}
