const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTestCustomers() {
  try {
    // Get company ID dari admin user yang sudah ada
    const adminUser = await prisma.user.findFirst({
      where: { email: 'admin@demo.com' }
    });

    if (!adminUser) {
      console.log('Admin user tidak ditemukan. Jalankan seed admin dulu.');
      return;
    }

    console.log('Company ID ditemukan:', adminUser.companyId);

    // Create test customers
    const customers = [
      {
        customerId: 'CUST001',
        companyId: adminUser.companyId,
        customerNm: 'PT. Maju Jaya',
        createdBy: adminUser.userId,
        changedBy: adminUser.userId
      },
      {
        customerId: 'CUST002', 
        companyId: adminUser.companyId,
        customerNm: 'CV. Sukses Mandiri',
        createdBy: adminUser.userId,
        changedBy: adminUser.userId
      },
      {
        customerId: 'CUST003',
        companyId: adminUser.companyId, 
        customerNm: 'UD. Sejahtera Bersama',
        createdBy: adminUser.userId,
        changedBy: adminUser.userId
      }
    ];

    for (const customer of customers) {
      const result = await prisma.tmsCustomer.create({
        data: customer
      });
      console.log('✅ Customer created:', result.customerNm);
    }

    console.log('🎉 Semua test customer berhasil dibuat!');
  } catch (error) {
    console.error('❌ Error creating test customers:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestCustomers();
