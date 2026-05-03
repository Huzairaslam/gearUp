import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class RepairServicesService {
  constructor(private readonly prisma: PrismaService) {}

  findAllPublic() {
    return this.prisma.service.findMany({ orderBy: { name: 'asc' } });
  }

  findAllAdmin() {
    return this.prisma.service.findMany({ orderBy: { name: 'asc' } });
  }

  async findOneAdmin(id: string) {
    const row = await this.prisma.service.findUnique({ where: { id } });
    if (!row) {
      throw new NotFoundException('Service not found');
    }
    return row;
  }

  create(dto: CreateServiceDto) {
    return this.prisma.service.create({
      data: {
        name: dto.name,
        totalHours: dto.totalHours,
        laborCharges: dto.laborCharges,
        mechanicsRequired: dto.mechanicsRequired,
      },
    });
  }

  async update(id: string, dto: UpdateServiceDto) {
    await this.findOneAdmin(id);
    return this.prisma.service.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOneAdmin(id);
    await this.prisma.service.delete({ where: { id } });
    return { ok: true };
  }
}
