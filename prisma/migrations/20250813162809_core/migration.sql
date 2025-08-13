-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "core";

-- CreateTable
CREATE TABLE "core"."tb_m_function" (
    "function_id" TEXT NOT NULL,
    "function_parent_id" TEXT,
    "function_nm" TEXT NOT NULL,
    "function_slug" TEXT,
    "function_active" BOOLEAN NOT NULL DEFAULT true,
    "function_order" INTEGER NOT NULL DEFAULT 0,
    "function_icon" TEXT,
    "function_visible" BOOLEAN NOT NULL DEFAULT false,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_function_pkey" PRIMARY KEY ("function_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_function_feature" (
    "function_feature_id" TEXT NOT NULL,
    "function_id" TEXT NOT NULL,
    "feature_nm" TEXT NOT NULL,
    "feature_element_id" TEXT NOT NULL,
    "feature_element_nm" TEXT NOT NULL,
    "feature_element_type" TEXT NOT NULL,
    "feature_element_icon" TEXT NOT NULL,
    "feature_element_action" TEXT NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_function_feature_pkey" PRIMARY KEY ("function_feature_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_role" (
    "role_id" TEXT NOT NULL,
    "company_id" TEXT,
    "role_nm" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "changed_dt" TIMESTAMP(3),
    "changed_by" TEXT,

    CONSTRAINT "tb_m_role_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "core"."tb_m_role_auth" (
    "role_id" TEXT NOT NULL,
    "function_feature_id" TEXT NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_role_auth_pkey" PRIMARY KEY ("role_id")
);

-- AddForeignKey
ALTER TABLE "core"."tb_m_function_feature" ADD CONSTRAINT "tb_m_function_feature_function_id_fkey" FOREIGN KEY ("function_id") REFERENCES "core"."tb_m_function"("function_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core"."tb_m_role_auth" ADD CONSTRAINT "tb_m_role_auth_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "core"."tb_m_role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "core"."tb_m_role_auth" ADD CONSTRAINT "tb_m_role_auth_function_feature_id_fkey" FOREIGN KEY ("function_feature_id") REFERENCES "core"."tb_m_function_feature"("function_feature_id") ON DELETE RESTRICT ON UPDATE CASCADE;
