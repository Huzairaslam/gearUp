import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMechanicSettingsDto } from './dto/update-mechanic-settings.dto';

@Injectable()
export class MechanicSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSingleton() {
    let row = await this.prisma.mechanicSettings.findFirst({
      orderBy: { updatedAt: 'desc' },
    });
    if (!row) {
      row = await this.prisma.mechanicSettings.create({
        data: { totalMechanicsCount: 3 },
      });
    }
    return row;
  }

  async update(dto: UpdateMechanicSettingsDto) {
    const current = await this.getSingleton();
    return this.prisma.mechanicSettings.update({
      where: { id: current.id },
      data: {
        ...(dto.totalMechanicsCount != null && {
          totalMechanicsCount: dto.totalMechanicsCount,
        }),
        ...(dto.availabilityStatus != null && {
          availabilityStatus: dto.availabilityStatus,
        }),
      },
    });
  }
}
