/*
  Warnings:

  - The primary key for the `tb_m_role_auth` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the `tb_m_role` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `company_id` to the `tb_m_role_auth` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "core"."tb_m_role_auth" DROP CONSTRAINT "tb_m_role_auth_role_id_fkey";

-- AlterTable
ALTER TABLE "core"."tb_m_role_auth" DROP CONSTRAINT "tb_m_role_auth_pkey",
ADD COLUMN     "company_id" TEXT NOT NULL,
ADD CONSTRAINT "tb_m_role_auth_pkey" PRIMARY KEY ("role_id", "company_id", "function_feature_id");

-- DropTable
DROP TABLE "core"."tb_m_role";
