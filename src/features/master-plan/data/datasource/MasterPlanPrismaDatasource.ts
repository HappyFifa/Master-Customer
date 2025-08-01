// src/features/master-plan/data/datasource/MasterPlanPrismaDatasource.ts

import { PrismaService } from '../../../../core/services/prisma.service';
import { MasterPlanEntity } from '../../domain/entity/MasterPlanEntity';

import { PagingDataResponse } from 'src/core/domain/DataTransferObject';

import { Injectable } from '@nestjs/common';

@Injectable()
export class MasterPlanPrismaDatasource {
  constructor(private readonly prisma: PrismaService) {}


  async findAll(
    page = 1,
    limit = 10,
    search?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    selectedFields?: string[],
    filters?: any,
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    const where: any = {};
    if (search) {
      where.OR = [
        { planNm: { contains: search, mode: 'insensitive' } },
        { planCd: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (filters?.planCd) {
      where.planCd = filters.planCd;
    }
    // Tambahkan filter lain jika perlu

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy['planCd'] = 'asc';
    }

    const select = selectedFields && selectedFields.length > 0
      ? Object.fromEntries(selectedFields.map(f => [f, true]))
      : undefined;

    const [rows, totalItems] = await Promise.all([
      this.prisma.plan.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        select,
      }),
      this.prisma.plan.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / limit);
    const data = rows.map(row => new MasterPlanEntity(
      row.planCd,
      row.planNm,
      row.description ?? null,
      row.userLimit,
      row.storageLimit,
      Number(row.price),
      row.isTrial,
      row.isActive,
      row.createdDt,
      row.createdBy
    ));
    return { data, totalItems, currentPage: page, totalPages };
  }

  async findById(id: string): Promise<MasterPlanEntity | null> {
    const row = await this.prisma.plan.findUnique({ where: { planCd: id } });
    if (!row) return null;
    return new MasterPlanEntity(
      row.planCd,
      row.planNm,
      row.description ?? null,
      row.userLimit,
      row.storageLimit,
      Number(row.price),
      row.isTrial,
      row.isActive,
      row.createdDt,
      row.createdBy
    );
  }

  async create(entity: MasterPlanEntity): Promise<MasterPlanEntity> {
    const created = await this.prisma.plan.create({
      data: {
        planCd: entity.planCd,
        planNm: entity.planNm,
        description: entity.description,
        userLimit: entity.userLimit,
        storageLimit: entity.storageLimit,
        price: entity.price,
        isTrial: entity.isTrial,
        isActive: entity.isActive,
        createdDt: entity.createdDt,
        createdBy: entity.createdBy,
      },
    });
    return new MasterPlanEntity(
      created.planCd,
      created.planNm,
      created.description ?? null,
      created.userLimit,
      created.storageLimit,
      Number(created.price),
      created.isTrial,
      created.isActive,
      created.createdDt,
      created.createdBy
    );
  }

  async update(entity: MasterPlanEntity): Promise<MasterPlanEntity> {
    const updated = await this.prisma.plan.update({
      where: { planCd: entity.planCd },
      data: {
        planNm: entity.planNm,
        description: entity.description,
        userLimit: entity.userLimit,
        storageLimit: entity.storageLimit,
        price: entity.price,
        isTrial: entity.isTrial,
        isActive: entity.isActive,
        // createdDt dan createdBy biasanya tidak diupdate
      },
    });
    return new MasterPlanEntity(
      updated.planCd,
      updated.planNm,
      updated.description ?? null,
      updated.userLimit,
      updated.storageLimit,
      Number(updated.price),
      updated.isTrial,
      updated.isActive,
      updated.createdDt,
      updated.createdBy
    );
  }

  async delete(id: string): Promise<void> {
    await this.prisma.plan.delete({ where: { planCd: id } });
    return;
  }
}
