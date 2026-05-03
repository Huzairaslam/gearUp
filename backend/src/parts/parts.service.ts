import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePartDto } from './dto/create-part.dto';
import { QueryPartsDto, PublicPartSort } from './dto/query-parts.dto';
import { UpdatePartDto } from './dto/update-part.dto';

@Injectable()
export class PartsService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublic(q: QueryPartsDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 24;
    const where: Prisma.PartWhereInput = {
      availableUnits: { gt: 0 },
      category: {
        status: q.categoryStatus ?? CategoryStatus.ACTIVE,
      },
    };
    if (q.categoryId) {
      where.categoryId = q.categoryId;
    }
    if (q.make) {
      where.make = { contains: q.make, mode: 'insensitive' };
    }
    if (q.minPrice != null || q.maxPrice != null) {
      where.price = {};
      if (q.minPrice != null) {
        where.price.gte = q.minPrice;
      }
      if (q.maxPrice != null) {
        where.price.lte = q.maxPrice;
      }
    }

    let orderBy: Prisma.PartOrderByWithRelationInput = { name: 'asc' };
    switch (q.sort) {
      case PublicPartSort.price_asc:
        orderBy = { price: 'asc' };
        break;
      case PublicPartSort.price_desc:
        orderBy = { price: 'desc' };
        break;
      case PublicPartSort.name_asc:
        orderBy = { name: 'asc' };
        break;
      default:
        break;
    }

    const [items, total] = await Promise.all([
      this.prisma.part.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true },
      }),
      this.prisma.part.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  async findOnePublic(id: string) {
    const row = await this.prisma.part.findFirst({
      where: {
        id,
        availableUnits: { gt: 0 },
        category: { status: CategoryStatus.ACTIVE },
      },
      include: { category: true },
    });
    if (!row) {
      throw new NotFoundException('Part not found');
    }
    return row;
  }

  findAllAdmin() {
    return this.prisma.part.findMany({
      orderBy: { name: 'asc' },
      include: { category: true },
    });
  }

  async findOneAdmin(id: string) {
    const row = await this.prisma.part.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!row) {
      throw new NotFoundException('Part not found');
    }
    return row;
  }

  create(dto: CreatePartDto) {
    return this.prisma.part.create({
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        make: dto.make,
        price: dto.price,
        availableUnits: dto.availableUnits,
        lowStockThreshold: dto.lowStockThreshold,
      },
      include: { category: true },
    });
  }

  async update(id: string, dto: UpdatePartDto) {
    await this.findOneAdmin(id);
    return this.prisma.part.update({
      where: { id },
      data: dto,
      include: { category: true },
    });
  }

  async remove(id: string) {
    await this.findOneAdmin(id);
    await this.prisma.part.delete({ where: { id } });
    return { ok: true };
  }
}
