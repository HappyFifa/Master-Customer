-- CreateTable
CREATE TABLE "core"."tb_m_role" (
    "role_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "role_nm" TEXT NOT NULL,
    "role_desc" TEXT,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,

    CONSTRAINT "tb_m_role_pkey" PRIMARY KEY ("role_id","company_id")
);

-- AddForeignKey
ALTER TABLE "core"."tb_m_role_auth" ADD CONSTRAINT "tb_m_role_auth_role_id_company_id_fkey" FOREIGN KEY ("role_id", "company_id") REFERENCES "core"."tb_m_role"("role_id", "company_id") ON DELETE RESTRICT ON UPDATE CASCADE;
