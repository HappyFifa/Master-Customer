-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "company";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "core";

-- CreateEnum
CREATE TYPE "public"."RoleCd" AS ENUM ('admin', 'staff', 'viewer');

-- CreateEnum
CREATE TYPE "public"."StepCd" AS ENUM ('setup_branch', 'setup_division', 'setup_user');

-- CreateEnum
CREATE TYPE "public"."SubscriptionSts" AS ENUM ('trial', 'active', 'expired', 'suspended');

-- CreateTable
CREATE TABLE "company"."tb_m_plan" (
    "plan_cd" VARCHAR(25) NOT NULL,
    "plan_nm" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255) DEFAULT '',
    "user_limit" INTEGER NOT NULL DEFAULT 0,
    "storage_limit" INTEGER NOT NULL DEFAULT 0,
    "price" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "is_trial" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_m_plan_pkey" PRIMARY KEY ("plan_cd")
);

-- CreateTable
CREATE TABLE "company"."tb_m_company" (
    "company_id" TEXT NOT NULL,
    "company_nm" VARCHAR(50) NOT NULL,
    "company_email" VARCHAR(100) NOT NULL,
    "company_phone" VARCHAR(20),
    "domain_url" VARCHAR(100) NOT NULL,
    "logo_url" VARCHAR(255),
    "plan_cd" VARCHAR(25) NOT NULL,
    "trial_start_dt" TIMESTAMP(3) NOT NULL,
    "trial_end_dt" TIMESTAMP(3) NOT NULL,
    "subscription_sts" "public"."SubscriptionSts" NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_dt" TIMESTAMP(3),
    "deleted_by" VARCHAR(50),

    CONSTRAINT "tb_m_company_pkey" PRIMARY KEY ("company_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_user" (
    "user_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "username" VARCHAR(50),
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(50) NOT NULL,
    "phone" VARCHAR(20),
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
    "user_id" VARCHAR(50) NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "expired_dt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_t_email_verification_pkey" PRIMARY KEY ("token_id")
);

-- CreateTable
CREATE TABLE "company"."tb_t_onboarding_progress" (
    "progress_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "step_cd" "public"."StepCd" NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_dt" TIMESTAMP(3),

    CONSTRAINT "tb_t_onboarding_progress_pkey" PRIMARY KEY ("progress_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_branch" (
    "branch_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "branch_nm" VARCHAR(50) NOT NULL,
    "branch_addr" VARCHAR(255),
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_m_branch_pkey" PRIMARY KEY ("branch_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_area" (
    "area_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "area_nm" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_area_pkey" PRIMARY KEY ("area_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_division" (
    "division_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "division_nm" VARCHAR(50) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_m_division_pkey" PRIMARY KEY ("division_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_department" (
    "department_id" TEXT NOT NULL,
    "division_id" VARCHAR(50) NOT NULL,
    "department_nm" VARCHAR(50) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_m_department_pkey" PRIMARY KEY ("department_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_position" (
    "position_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "position_nm" VARCHAR(50) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" VARCHAR(50),

    CONSTRAINT "tb_m_position_pkey" PRIMARY KEY ("position_id")
);

-- CreateTable
CREATE TABLE "company"."tb_m_company_relation" (
    "company_relation_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "branch_id" VARCHAR(50) NOT NULL,
    "area_id" VARCHAR(50) NOT NULL,
    "division_id" VARCHAR(50) NOT NULL,
    "department_id" VARCHAR(50) NOT NULL,
    "position_id" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_company_relation_pkey" PRIMARY KEY ("company_relation_id")
);

-- CreateTable
CREATE TABLE "company"."tb_r_subscription_log" (
    "log_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "plan_cd" VARCHAR(50) NOT NULL,
    "payment_ref" VARCHAR(255),
    "status" VARCHAR(50) NOT NULL,
    "paid_amount" DECIMAL(65,30) NOT NULL,
    "paid_at" TIMESTAMP(3),

    CONSTRAINT "tb_r_subscription_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "company"."tb_h_company_change_log" (
    "log_id" TEXT NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "field_nm" VARCHAR(50) NOT NULL,
    "old_value" VARCHAR(255),
    "new_value" VARCHAR(255),
    "changed_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_h_company_change_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_function" (
    "function_id" TEXT NOT NULL,
    "function_parent_id" VARCHAR(50),
    "function_nm" VARCHAR(50) NOT NULL,
    "function_slug" VARCHAR(50),
    "function_active" BOOLEAN NOT NULL DEFAULT true,
    "function_order" INTEGER NOT NULL DEFAULT 0,
    "function_icon" VARCHAR(50),
    "function_visible" BOOLEAN NOT NULL DEFAULT false,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_function_pkey" PRIMARY KEY ("function_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_function_feature" (
    "function_feature_id" TEXT NOT NULL,
    "function_id" VARCHAR(50) NOT NULL,
    "feature_nm" VARCHAR(50) NOT NULL,
    "feature_element_id" VARCHAR(50) NOT NULL,
    "feature_element_nm" VARCHAR(50) NOT NULL,
    "feature_element_type" VARCHAR(50) NOT NULL,
    "feature_element_icon" VARCHAR(50) NOT NULL,
    "feature_element_action" VARCHAR(50) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_function_feature_pkey" PRIMARY KEY ("function_feature_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_role" (
    "role_id" VARCHAR(50) NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "role_nm" VARCHAR(50) NOT NULL,
    "role_desc" VARCHAR(255),
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_role_pkey" PRIMARY KEY ("role_id","company_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_role_auth" (
    "role_id" VARCHAR(50) NOT NULL,
    "company_id" VARCHAR(50) NOT NULL,
    "function_id" VARCHAR(50) NOT NULL,
    "features" JSONB,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(50) NOT NULL,

    CONSTRAINT "tb_m_role_auth_pkey" PRIMARY KEY ("role_id","company_id","function_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_company_domain_url_key" ON "company"."tb_m_company"("domain_url");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_user_email_key" ON "company"."tb_m_user"("email");

-- CreateIndex
CREATE INDEX "idx_function_active" ON "core"."tb_m_function"("function_active");

-- CreateIndex
CREATE INDEX "idx_function_parent" ON "core"."tb_m_function"("function_parent_id");

-- CreateIndex
CREATE INDEX "idx_function_feature_function" ON "core"."tb_m_function_feature"("function_id");

-- CreateIndex
CREATE INDEX "idx_function_feature_lookup" ON "core"."tb_m_function_feature"("function_feature_id", "function_id");

-- CreateIndex
CREATE INDEX "idx_rbac_composite" ON "core"."tb_m_role_auth"("role_id", "company_id", "function_id");

-- CreateIndex
CREATE INDEX "idx_company_role" ON "core"."tb_m_role_auth"("company_id", "role_id");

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
ALTER TABLE "company"."tb_m_area" ADD CONSTRAINT "tb_m_area_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_division" ADD CONSTRAINT "tb_m_division_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_department" ADD CONSTRAINT "tb_m_department_division_id_fkey" FOREIGN KEY ("division_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_position" ADD CONSTRAINT "tb_m_position_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "company"."tb_m_branch"("branch_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "company"."tb_m_area"("area_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_division_id_fkey" FOREIGN KEY ("division_id") REFERENCES "company"."tb_m_division"("division_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "company"."tb_m_department"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_m_company_relation" ADD CONSTRAINT "tb_m_company_relation_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "company"."tb_m_position"("position_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_r_subscription_log" ADD CONSTRAINT "tb_r_subscription_log_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company"."tb_h_company_change_log" ADD CONSTRAINT "tb_h_company_change_log_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"."tb_m_company"("company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core"."tb_m_function_feature" ADD CONSTRAINT "tb_m_function_feature_function_id_fkey" FOREIGN KEY ("function_id") REFERENCES "core"."tb_m_function"("function_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core"."tb_m_role_auth" ADD CONSTRAINT "tb_m_role_auth_role_id_company_id_fkey" FOREIGN KEY ("role_id", "company_id") REFERENCES "core"."tb_m_role"("role_id", "company_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core"."tb_m_role_auth" ADD CONSTRAINT "tb_m_role_auth_function_id_fkey" FOREIGN KEY ("function_id") REFERENCES "core"."tb_m_function"("function_id") ON DELETE RESTRICT ON UPDATE CASCADE;
