import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAllPublic() {
    return this.prisma.category.findMany({
      where: { status: CategoryStatus.ACTIVE },
      orderBy: { name: 'asc' },
    });
  }

  findAllAdmin() {
    return this.prisma.category.findMany({ orderBy: { name: 'asc' } });
  }

  async findOneAdmin(id: string) {
    const row = await this.prisma.category.findUnique({ where: { id } });
    if (!row) {
      throw new NotFoundException('Category not found');
    }
    return row;
  }

  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
        status: dto.status ?? CategoryStatus.ACTIVE,
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOneAdmin(id);
    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOneAdmin(id);
    await this.prisma.category.delete({ where: { id } });
    return { ok: true };
  }
}
