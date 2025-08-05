// Utility to reset test database before e2e tests
import { PrismaClient } from '../../generated/prisma';

export async function resetTestDb() {
  const prisma = new PrismaClient();
  // Hapus data user, company, dan data lain yang berkaitan dengan e2e
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_m_user" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_m_company" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_m_plan" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_m_branch" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_m_division" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_t_email_verification" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_t_onboarding_progress" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_r_subscription_log" RESTART IDENTITY CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "company"."tb_h_company_change_log" RESTART IDENTITY CASCADE`;
  await prisma.$disconnect();
}
