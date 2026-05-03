import { BadRequestException, Injectable } from '@nestjs/common';
import {
  BookingStatus,
  MechanicAvailabilityStatus,
  OperatingHours,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const SLOT_STEP_MINUTES = 30;
/** Scheduling interprets OperatingHours times as UTC wall-clock on each calendar day (see README). */
const ADVISORY_LOCK_KEY = 82736401;

@Injectable()
export class SchedulingService {
  constructor(private readonly prisma: PrismaService) {}

  getAdvisoryLockKey(): number {
    return ADVISORY_LOCK_KEY;
  }

  async sumMechanicsUsed(
    tx: Prisma.TransactionClient,
    startAt: Date,
    endAt: Date,
  ): Promise<number> {
    const rows = await tx.booking.findMany({
      where: {
        status: BookingStatus.CONFIRMED,
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
      select: { mechanicsAllocated: true },
    });
    return rows.reduce((s, r) => s + r.mechanicsAllocated, 0);
  }

  async assertSlotAllowed(
    tx: Prisma.TransactionClient,
    startAt: Date,
    endAt: Date,
    mechanicsRequired: number,
  ): Promise<void> {
    const settings = await tx.mechanicSettings.findFirst({
      orderBy: { updatedAt: 'desc' },
    });
    if (!settings) {
      throw new BadRequestException('Mechanic settings not configured');
    }
    if (settings.availabilityStatus !== MechanicAvailabilityStatus.AVAILABLE) {
      throw new BadRequestException('Mechanics are not available');
    }
    await this.assertWithinOperatingHours(startAt, endAt);
    await this.assertNoBreakOverlap(startAt, endAt);

    const used = await this.sumMechanicsUsed(tx, startAt, endAt);
    if (used + mechanicsRequired > settings.totalMechanicsCount) {
      throw new BadRequestException('No mechanic capacity for this time slot');
    }
  }

  async findAvailableSlots(params: {
    partId: string;
    serviceId: string;
    from: Date;
    to: Date;
    limit?: number;
  }): Promise<Date[]> {
    const { partId, serviceId, from, to } = params;
    const limit = params.limit ?? 50;

    const [part, service, settings] = await Promise.all([
      this.prisma.part.findUnique({
        where: { id: partId },
      }),
      this.prisma.service.findUnique({ where: { id: serviceId } }),
      this.prisma.mechanicSettings.findFirst({ orderBy: { updatedAt: 'desc' } }),
    ]);

    if (!part || part.availableUnits <= 0) {
      return [];
    }
    if (!service) {
      throw new BadRequestException('Service not found');
    }
    if (
      !settings ||
      settings.availabilityStatus !== MechanicAvailabilityStatus.AVAILABLE
    ) {
      return [];
    }

    const durationMs = Number(service.totalHours) * 3600_000;
    const hoursRows = await this.prisma.operatingHours.findMany();
    const hoursByDow = new Map<number, OperatingHours>();
    for (const h of hoursRows) {
      hoursByDow.set(h.dayOfWeek, h);
    }

    const slots: Date[] = [];
    const cursor = this.snapUpToSlotGrid(new Date(from.getTime()));
    const stepMs = SLOT_STEP_MINUTES * 60_000;

    while (cursor.getTime() <= to.getTime() && slots.length < limit) {
      const end = new Date(cursor.getTime() + durationMs);
      if (end.getTime() > to.getTime()) {
        break;
      }
      try {
        await this.assertWithinOperatingHours(cursor, end, hoursByDow);
        await this.assertNoBreakOverlap(cursor, end, hoursByDow);
        const used = await this.sumMechanicsUsed(this.prisma, cursor, end);
        if (used + service.mechanicsRequired <= settings.totalMechanicsCount) {
          slots.push(new Date(cursor.getTime()));
        }
      } catch {
        /* skip invalid slot */
      }
      cursor.setTime(cursor.getTime() + stepMs);
    }

    return slots;
  }

  private async assertWithinOperatingHours(
    startAt: Date,
    endAt: Date,
    hoursByDow?: Map<number, OperatingHours>,
  ): Promise<void> {
    const map =
      hoursByDow ??
      new Map(
        (await this.prisma.operatingHours.findMany()).map((h) => [h.dayOfWeek, h]),
      );

    if (!this.sameUtcCalendarDay(startAt, endAt)) {
      throw new BadRequestException('Service must finish the same UTC calendar day');
    }

    const dow = startAt.getUTCDay();
    const row = map.get(dow);
    if (!row || row.isClosed || !row.openTime || !row.closeTime) {
      throw new BadRequestException('Shop closed');
    }

    const open = this.combineUtcDateAndTime(startAt, row.openTime);
    const close = this.combineUtcDateAndTime(startAt, row.closeTime);
    if (startAt < open || endAt > close) {
      throw new BadRequestException('Outside operating hours');
    }
  }

  private async assertNoBreakOverlap(
    startAt: Date,
    endAt: Date,
    hoursByDow?: Map<number, OperatingHours>,
  ): Promise<void> {
    const map =
      hoursByDow ??
      new Map(
        (await this.prisma.operatingHours.findMany()).map((h) => [h.dayOfWeek, h]),
      );
    const dow = startAt.getUTCDay();
    const row = map.get(dow);
    if (!row?.breakStart || !row.breakEnd) {
      return;
    }
    const b0 = this.combineUtcDateAndTime(startAt, row.breakStart);
    const b1 = this.combineUtcDateAndTime(startAt, row.breakEnd);
    if (startAt < b1 && endAt > b0) {
      throw new BadRequestException('Overlaps break hours');
    }
  }

  private sameUtcCalendarDay(a: Date, b: Date): boolean {
    return (
      a.getUTCFullYear() === b.getUTCFullYear() &&
      a.getUTCMonth() === b.getUTCMonth() &&
      a.getUTCDate() === b.getUTCDate()
    );
  }

  private snapUpToSlotGrid(d: Date): Date {
    const stepMs = SLOT_STEP_MINUTES * 60_000;
    const t = d.getTime();
    const rem = t % stepMs;
    if (rem === 0) {
      return new Date(t);
    }
    return new Date(t + (stepMs - rem));
  }

  private combineUtcDateAndTime(date: Date, timeHHmm: string): Date {
    const [hh, mm] = timeHHmm.split(':').map((x) => Number.parseInt(x, 10));
    return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hh, mm, 0, 0),
    );
  }
}
