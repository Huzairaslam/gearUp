import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertOperatingHoursDto } from './dto/upsert-operating-hours.dto';

@Injectable()
export class OperatingHoursService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.operatingHours.findMany({
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async findOneByDay(dayOfWeek: number) {
    const row = await this.prisma.operatingHours.findUnique({
      where: { dayOfWeek },
    });
    if (!row) {
      throw new NotFoundException('Operating hours not found for day');
    }
    return row;
  }

  upsertDay(dto: UpsertOperatingHoursDto) {
    return this.prisma.operatingHours.upsert({
      where: { dayOfWeek: dto.dayOfWeek },
      create: {
        dayOfWeek: dto.dayOfWeek,
        isClosed: dto.isClosed ?? false,
        openTime: dto.openTime ?? null,
        closeTime: dto.closeTime ?? null,
        breakStart: dto.breakStart ?? null,
        breakEnd: dto.breakEnd ?? null,
      },
      update: {
        isClosed: dto.isClosed,
        openTime: dto.openTime,
        closeTime: dto.closeTime,
        breakStart: dto.breakStart,
        breakEnd: dto.breakEnd,
      },
    });
  }
}
