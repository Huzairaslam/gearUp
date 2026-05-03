import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { SchedulingService } from '../availability/scheduling.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const SLOT_STEP_MS = 30 * 60_000;

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scheduling: SchedulingService,
  ) {}

  findAllAdmin() {
    return this.prisma.booking.findMany({
      orderBy: { startAt: 'desc' },
      include: { part: true, service: true },
    });
  }

  async create(dto: CreateBookingDto) {
    const startAt = new Date(dto.startAt);
    if (startAt.getTime() % SLOT_STEP_MS !== 0) {
      throw new BadRequestException('startAt must align to 30-minute slots (UTC)');
    }

    const service = await this.prisma.service.findUnique({
      where: { id: dto.serviceId },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const durationMs = Number(service.totalHours) * 3600_000;
    const endAt = new Date(startAt.getTime() + durationMs);

    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(82736401)`;

      const rows = await tx.$queryRaw<Array<{ id: string; availableUnits: number }>>(
        Prisma.sql`SELECT id, "availableUnits" FROM "Part" WHERE id = ${dto.partId} FOR UPDATE`,
      );
      const row = rows[0];
      if (!row) {
        throw new NotFoundException('Part not found');
      }
      if (row.availableUnits < 1) {
        throw new BadRequestException('Insufficient inventory');
      }

      await this.scheduling.assertSlotAllowed(
        tx,
        startAt,
        endAt,
        service.mechanicsRequired,
      );

      const booking = await tx.booking.create({
        data: {
          partId: dto.partId,
          serviceId: dto.serviceId,
          startAt,
          endAt,
          mechanicsAllocated: service.mechanicsRequired,
          status: BookingStatus.CONFIRMED,
          customerEmail: dto.customerEmail ?? null,
        },
        include: { part: true, service: true },
      });

      await tx.part.update({
        where: { id: dto.partId },
        data: { availableUnits: { decrement: 1 } },
      });

      return booking;
    });
  }
}
