import { PrismaClient, Prisma } from '../generated/prisma';

const prisma = new PrismaClient();

async function main() {
  const plans: Prisma.PlanCreateManyInput[] = [];

  for (let i = 1; i <= 100; i++) {
    plans.push({
      planCd: `PLAN${i.toString().padStart(3, '0')}`,
      planNm: `Plan ${i}`,
      description: `Deskripsi plan ${i}`,
      userLimit: 10 + i,
      storageLimit: 100 + i * 10,
      price: (100000 + i * 5000),
      isTrial: i % 2 === 0,
      isActive: true,
      createdDt: new Date(),
      createdBy: 'seed-script',
    });
  }

  await prisma.plan.createMany({
    data: plans,
    skipDuplicates: true,
  });

  console.log('100 master plan berhasil dibuat!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
