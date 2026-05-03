import { CategoryStatus, MechanicAvailabilityStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const mechanicId = '00000000-0000-4000-8000-000000000001';
  await prisma.mechanicSettings.upsert({
    where: { id: mechanicId },
    create: {
      id: mechanicId,
      totalMechanicsCount: 3,
      availabilityStatus: MechanicAvailabilityStatus.AVAILABLE,
    },
    update: {},
  });

  const defaults = [
    { dayOfWeek: 0, isClosed: true },
    { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
    { dayOfWeek: 2, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
    { dayOfWeek: 3, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
    { dayOfWeek: 4, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
    { dayOfWeek: 5, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
    { dayOfWeek: 6, openTime: '10:00', closeTime: '14:00', isClosed: false },
  ];

  for (const d of defaults) {
    await prisma.operatingHours.upsert({
      where: { dayOfWeek: d.dayOfWeek },
      create: {
        dayOfWeek: d.dayOfWeek,
        openTime: d.openTime ?? null,
        closeTime: d.closeTime ?? null,
        breakStart: d.breakStart ?? null,
        breakEnd: d.breakEnd ?? null,
        isClosed: d.isClosed ?? false,
      },
      update: {
        openTime: d.openTime ?? null,
        closeTime: d.closeTime ?? null,
        breakStart: d.breakStart ?? null,
        breakEnd: d.breakEnd ?? null,
        isClosed: d.isClosed ?? false,
      },
    });
  }

  const engine = await prisma.category.upsert({
    where: { id: 'cat-engine' },
    create: {
      id: 'cat-engine',
      name: 'Engine',
      description: 'Engine components',
      status: CategoryStatus.ACTIVE,
    },
    update: {},
  });

  const brakes = await prisma.category.upsert({
    where: { id: 'cat-brakes' },
    create: {
      id: 'cat-brakes',
      name: 'Brake System',
      description: 'Pads, rotors, calipers',
      status: CategoryStatus.ACTIVE,
    },
    update: {},
  });

  await prisma.part.upsert({
    where: { id: 'part-oil-filter-a' },
    create: {
      id: 'part-oil-filter-a',
      categoryId: engine.id,
      name: 'Synthetic Oil Filter Pro',
      make: 'GearFlow',
      price: 24.99,
      availableUnits: 12,
      lowStockThreshold: 3,
    },
    update: {},
  });

  await prisma.part.upsert({
    where: { id: 'part-brake-pad-b' },
    create: {
      id: 'part-brake-pad-b',
      categoryId: brakes.id,
      name: 'Ceramic Brake Pads (Front)',
      make: 'StopRight',
      price: 89.5,
      availableUnits: 4,
      lowStockThreshold: 2,
    },
    update: {},
  });

  await prisma.service.upsert({
    where: { id: 'svc-oil-change' },
    create: {
      id: 'svc-oil-change',
      name: 'Oil Change',
      totalHours: 1,
      laborCharges: 49.99,
      mechanicsRequired: 1,
    },
    update: {},
  });

  await prisma.service.upsert({
    where: { id: 'svc-brake-job' },
    create: {
      id: 'svc-brake-job',
      name: 'Brake Service',
      totalHours: 3,
      laborCharges: 199,
      mechanicsRequired: 2,
    },
    update: {},
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
