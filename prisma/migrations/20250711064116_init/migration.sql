-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "company";

-- CreateEnum
CREATE TYPE "public"."RoleCd" AS ENUM ('admin', 'staff', 'viewer');

-- CreateEnum
CREATE TYPE "public"."StepCd" AS ENUM ('setup_branch', 'setup_division', 'setup_user');

-- CreateEnum
CREATE TYPE "public"."SubscriptionSts" AS ENUM ('trial', 'active', 'expired', 'suspended');

-- CreateTable
CREATE TABLE "company"."tb_m_plan" (
    "plan_cd" TEXT NOT NULL,
    "plan_nm" TEXT NOT NULL,
    "description" TEXT,
    "user_limit" INTEGER NOT NULL,
    "storage_limit" INTEGER NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "is_trial" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_plan_pkey" PRIMARY KEY ("plan_cd")
);

-- CreateTable
CREATE TABLE "company"."tb_m_company" (
    "company_id" TEXT NOT NULL,
    "company_nm" TEXT NOT NULL,
    "company_email" TEXT NOT NULL,
    "company_phone" TEXT,
    "domain_url" TEXT NOT NULL,
    "logo_url" TEXT,
    "plan_cd" TEXT NOT NULL,
    "trial_start_dt" TIMESTAMP(3) NOT NULL,
    "trial_end_dt" TIMESTAMP(3) NOT NULL,
    "subscription_sts" "public"."SubscriptionSts" NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_dt" TIMESTAMP(3),
    "deleted_by" TEXT,

    CONSTRAINT "tb_m_company_pkey" PRIMARY KEY ("company_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_user" (
    "user_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "role_cd" "public"."RoleCd" NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "last_login_dt" TIMESTAMP(3),
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_dt" TIMESTAMP(3),
    "deleted_by" TEXT,

    CONSTRAINT "tb_m_user_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "company"."tb_t_email_verification" (
    "token_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expired_dt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_t_email_verification_pkey" PRIMARY KEY ("token_id")
);

-- CreateTable
CREATE TABLE "company"."tb_t_onboarding_progress" (
    "progress_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "step_cd" "public"."StepCd" NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_dt" TIMESTAMP(3),

    CONSTRAINT "tb_t_onboarding_progress_pkey" PRIMARY KEY ("progress_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_branch" (
    "branch_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "branch_nm" TEXT NOT NULL,
    "branch_addr" TEXT,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_branch_pkey" PRIMARY KEY ("branch_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_division" (
    "division_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "division_nm" TEXT NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_m_division_pkey" PRIMARY KEY ("division_id")
);

-- CreateTable
CREATE TABLE "company"."tb_r_subscription_log" (
    "log_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "plan_cd" TEXT NOT NULL,
    "payment_ref" TEXT,
    "status" TEXT NOT NULL,
    "paid_amount" DECIMAL(65,30) NOT NULL,
    "paid_at" TIMESTAMP(3),

    CONSTRAINT "tb_r_subscription_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "company"."tb_h_company_change_log" (
    "log_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "field_nm" TEXT NOT NULL,
    "old_value" TEXT,
    "new_value" TEXT,
    "changed_by" TEXT NOT NULL,

    CONSTRAINT "tb_h_company_change_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_company_domain_url_key" ON "company"."tb_m_company"("domain_url");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_user_email_key" ON "company"."tb_m_user"("email");

-- AddForeignKey
ALTER TABLE "company"."tb_m_company" ADD CONSTRAINT "tb_m_company_plan_cd_fkey" FOREIGN KEY ("plan_cd") REFERENCES "company"."tb_m_plan"("plan_cd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_user" ADD CONSTRAINT "tb_m_user_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_t_email_verification" ADD CONSTRAINT "tb_t_email_verification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "company"."tb_m_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_t_onboarding_progress" ADD CONSTRAINT "tb_t_onboarding_progress_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_branch" ADD CONSTRAINT "tb_m_branch_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_division" ADD CONSTRAINT "tb_m_division_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_r_subscription_log" ADD CONSTRAINT "tb_r_subscription_log_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_h_company_change_log" ADD CONSTRAINT "tb_h_company_change_log_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;
