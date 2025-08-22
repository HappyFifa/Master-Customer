/*
  Warnings:

  - The primary key for the `tb_m_driver` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `driver_id` on the `tb_m_driver` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(20)`.
  - You are about to alter the column `driver_nm` on the `tb_m_driver` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `driver_phone` on the `tb_m_driver` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(36)`.
  - You are about to alter the column `created_by` on the `tb_m_driver` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(36)`.
  - You are about to alter the column `changed_by` on the `tb_m_driver` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(36)`.
  - A unique constraint covering the columns `[driver_id]` on the table `tb_m_driver` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "tms"."tb_m_driver" DROP CONSTRAINT IF EXISTS "tb_m_driver_pkey";

ALTER TABLE "tms"."tb_m_driver"
    ALTER COLUMN "driver_id" SET DATA TYPE VARCHAR(20),
    ALTER COLUMN "driver_nm" SET DATA TYPE VARCHAR(50),
    ALTER COLUMN "driver_phone" SET DATA TYPE VARCHAR(36),
    ALTER COLUMN "created_by" SET DATA TYPE VARCHAR(36),
    ALTER COLUMN "changed_by" SET DATA TYPE VARCHAR(36);

-- re-create the primary key under the desired name
ALTER TABLE "tms"."tb_m_driver" ADD CONSTRAINT "pk_tms_driver" PRIMARY KEY ("driver_id");

-- CreateTable
CREATE TABLE "tms"."tb_m_vehicle" (
    "vehicle_id" VARCHAR(20) NOT NULL,
    "vehicle_regno" VARCHAR(50) NOT NULL,
    "vehicle_nm" VARCHAR(50) NOT NULL,
    "vehicle_attribute" JSONB,
    "created_by" VARCHAR(36) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(36) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tms_vehicle" PRIMARY KEY ("vehicle_id")
);

-- CreateTable
CREATE TABLE "tms"."tb_m_area" (
    "area_id" VARCHAR(20) NOT NULL,
    "area_nm" VARCHAR(50) NOT NULL,
    "created_by" VARCHAR(36) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(36) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tms_area" PRIMARY KEY ("area_id")
);

-- CreateTable
CREATE TABLE "tms"."tb_m_logistic_point" (
    "lp_id" VARCHAR(20) NOT NULL,
    "lp_nm" VARCHAR(50) NOT NULL,
    "lp_addr" VARCHAR(100) NOT NULL,
    "lp_color" VARCHAR(20) NOT NULL,
    "area_id" VARCHAR(20) NOT NULL,
    "geofence_id" VARCHAR(36),
    "remark" VARCHAR(255),
    "created_by" VARCHAR(36) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(36) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tms_logistic_point" PRIMARY KEY ("lp_id")
);

-- CreateTable
CREATE TABLE "tms"."tb_m_customer" (
    "customer_id" VARCHAR(20) NOT NULL,
    "customer_nm" VARCHAR(50) NOT NULL,
    "created_by" VARCHAR(36) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(36) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tms_customer" PRIMARY KEY ("customer_id")
);

-- CreateTable
CREATE TABLE "tms"."tb_m_plant" (
    "plant_id" VARCHAR(20) NOT NULL,
    "plant_nm" VARCHAR(50) NOT NULL,
    "created_by" VARCHAR(36) NOT NULL,
    "created_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed_by" VARCHAR(36) NOT NULL,
    "changed_dt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tms_plant" PRIMARY KEY ("plant_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_vehicle_vehicle_id_key" ON "tms"."tb_m_vehicle"("vehicle_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_vehicle_vehicle_regno_key" ON "tms"."tb_m_vehicle"("vehicle_regno");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_area_area_id_key" ON "tms"."tb_m_area"("area_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_logistic_point_lp_id_key" ON "tms"."tb_m_logistic_point"("lp_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_customer_customer_id_key" ON "tms"."tb_m_customer"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_plant_plant_id_key" ON "tms"."tb_m_plant"("plant_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_m_driver_driver_id_key" ON "tms"."tb_m_driver"("driver_id");

-- AddForeignKey
ALTER TABLE "tms"."tb_m_logistic_point" ADD CONSTRAINT "tb_m_logistic_point_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "tms"."tb_m_area"("area_id") ON DELETE RESTRICT ON UPDATE CASCADE;
