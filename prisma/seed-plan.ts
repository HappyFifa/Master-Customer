import { PrismaClient, Prisma } from '@prisma/client';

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

  await prisma.function.createMany({
    data: [
      {
        functionId: 'master',
        functionNm: 'Master',
        functionParentId:null,
        functionSlug:'master',
        functionActive: true,
        functionOrder:0,
        functionIcon:'master',
        functionVisible:true,
        createdDt: new Date(),
        createdBy: 'seed-script',
        changedBy: 'seed-script',
        changedDt: new Date(),
      },
      {
        functionId: 'master-plan',
        functionNm: 'Master Plan',
        functionParentId:'master',
        functionSlug:'master-plan',
        functionActive: true,
        functionOrder:1,
        functionIcon:'master-plan',
        functionVisible:true,
        createdDt: new Date(),
        createdBy: 'seed-script',
        changedBy: 'seed-script',
        changedDt: new Date(),
      },
      {
        functionId: 'self-service',
        functionNm: 'Self Service',
        functionParentId:null,
        functionSlug:'self-service',
        functionActive: true,
        functionOrder:2,
        functionIcon:'self-service',
        functionVisible:true,
        createdDt: new Date(),
        createdBy: 'seed-script',
        changedBy: 'seed-script',
        changedDt: new Date(),
      },
      {
        functionId: 'presence',
        functionNm: 'Presence',
        functionParentId:'self-service',
        functionSlug:'presence',
        functionActive: true,
        functionOrder:3,
        functionIcon:'presence',
        functionVisible:true,
        createdDt: new Date(),
        createdBy: 'seed-script',
        changedBy: 'seed-script',
        changedDt: new Date(),
      },
      {
        functionId: 'report',
        functionNm: 'Report',
        functionParentId:null,
        functionSlug:'report',
        functionActive: true,
        functionOrder:4,
        functionIcon:'master',
        functionVisible:true,
        createdDt: new Date(),
        createdBy: 'seed-script',
        changedBy: 'seed-script',
        changedDt: new Date(),
      },
    ],
    skipDuplicates: true,
  });
  console.log('master function berhasil dibuat!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });