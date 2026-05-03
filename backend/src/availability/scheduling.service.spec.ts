import { BookingStatus, MechanicAvailabilityStatus } from '@prisma/client';
import { SchedulingService } from './scheduling.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SchedulingService', () => {
  it('findAvailableSlots returns UTC slots when mechanics and hours allow', async () => {
    const prismaMock = {
      part: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          availableUnits: 3,
        }),
      },
      service: {
        findUnique: jest.fn().mockResolvedValue({
          id: 's1',
          totalHours: 1,
          mechanicsRequired: 1,
        }),
      },
      mechanicSettings: {
        findFirst: jest.fn().mockResolvedValue({
          totalMechanicsCount: 3,
          availabilityStatus: MechanicAvailabilityStatus.AVAILABLE,
        }),
      },
      operatingHours: {
        findMany: jest.fn().mockResolvedValue([
          {
            dayOfWeek: 3,
            isClosed: false,
            openTime: '09:00',
            closeTime: '17:00',
            breakStart: '12:00',
            breakEnd: '13:00',
          },
        ]),
      },
      booking: {
        findMany: jest.fn().mockResolvedValue([
          {
            mechanicsAllocated: 3,
            status: BookingStatus.CONFIRMED,
          },
        ]),
      },
    } as unknown as PrismaService;

    const svc = new SchedulingService(prismaMock);
    const from = new Date(Date.UTC(2026, 4, 6, 9, 0, 0)); // Wed (UTC)
    const to = new Date(Date.UTC(2026, 4, 6, 17, 0, 0));
    const slots = await svc.findAvailableSlots({
      partId: 'p1',
      serviceId: 's1',
      from,
      to,
      limit: 20,
    });

    expect(slots.length).toBe(0);
    prismaMock.booking.findMany = jest.fn().mockResolvedValue([]);
    const slotsOk = await svc.findAvailableSlots({
      partId: 'p1',
      serviceId: 's1',
      from,
      to,
      limit: 20,
    });
    expect(slotsOk.length).toBeGreaterThan(0);
    expect(slotsOk[0].getUTCMinutes() % 30).toBe(0);
  });
});
