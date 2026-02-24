import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Mulai seeding admin user...');

  // 1. Buat Plan terlebih dahulu jika belum ada
  const adminPlan = await prisma.plan.upsert({
    where: { planCd: 'ADMIN_PLAN' },
    update: {},
    create: {
      planCd: 'ADMIN_PLAN',
      planNm: 'Admin Plan',
      description: 'Plan khusus untuk admin demo',
      userLimit: 999,
      storageLimit: 999999,
      price: 0,
      isTrial: false,
      isActive: true,
      createdBy: 'seed-admin',
    },
  });

  console.log('✅ Plan admin berhasil dibuat:', adminPlan.planCd);

  // 2. Buat Company terlebih dahulu
  const demoCompany = await prisma.company.upsert({
    where: { domainUrl: 'demo.tms-company.com' },
    update: {},
    create: {
      companyNm: 'Demo Company',
      companyEmail: 'admin@demo.com',
      companyPhone: '+62-000-000-0000',
      domainUrl: 'demo.tms-company.com',
      logoUrl: null,
      planCd: 'ADMIN_PLAN',
      trialStartDt: new Date(),
      trialEndDt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 tahun dari sekarang
      subscriptionSts: 'active',
      createdBy: 'seed-admin',
    },
  });

  console.log('✅ Company demo berhasil dibuat:', demoCompany.companyId);

  // 3. Hash password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash('demo', saltRounds);

  // 4. Buat User Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {
      passwordHash: hashedPassword,
      fullName: 'Admin Demo',
      roleCd: 'admin',
      isVerified: true,
      changedBy: 'seed-admin',
      changedDt: new Date(),
    },
    create: {
      companyId: demoCompany.companyId,
      email: 'admin@demo.com',
      username: 'admin',
      passwordHash: hashedPassword,
      fullName: 'Admin Demo',
      phone: '+62-000-000-0000',
      roleCd: 'admin',
      isVerified: true,
      createdBy: 'seed-admin',
    },
  });

  console.log('✅ User admin berhasil dibuat:', adminUser.userId);
  console.log('📧 Email:', adminUser.email);
  console.log('🔑 Password: demo');
  console.log('👤 Role:', adminUser.roleCd);

  console.log('\n🎉 Seeding admin user selesai!');
  console.log('🔐 Login credentials:');
  console.log('   Email: admin@demo.com');
  console.log('   Password: demo');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
