// src/features/master-plan/data/datasource/MasterPlanPrismaDatasource.ts

import { PrismaService } from '../../../../core/services/prisma.service';
import { MasterPlanEntity } from '../../domain/entity/MasterPlanEntity';

import { PagingDataResponse, PagingRequestDto, SearchDto } from 'src/core/domain/DataTransferObject';

import { Injectable } from '@nestjs/common';
import { PrismaWhereUtil } from '@/core/utils/prisma-where.util';
import { PrismaSortUtil } from '@/core/utils/prisma-sort.util';
// import { MasterPlanPagingFilterDto } from '../../presentation/dto/MasterPlanPagingFilterDto';

@Injectable()
export class MasterPlanPrismaDatasource {
  constructor(private readonly prisma: PrismaService) { }


  async findAll(
    filters: PagingRequestDto
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    const where: any = {};
    const orderBy: any[] = [];


    console.info({ "type": "DATASOURCE", filters })

    if (filters.quickSearch) {
      where.OR = [
        { description: { contains: filters.quickSearch, mode: 'insensitive' } }
      ];
    }

    if (filters.search) {
      const prismaWhere = PrismaWhereUtil.buildWhere(filters.search);
      console.log({ "prismaWhere": prismaWhere });
      where.AND = prismaWhere;
    }

    if(filters.sort) {
      const prismaSort = PrismaSortUtil.buildOrderBy(filters.sort)
      // Prisma uses 'asc' and 'desc' for sorting
      // orderBy.push({ [field]: direction });
      orderBy.push(...prismaSort);
      console.log({ "prismaSort": prismaSort,orderBy });
    }

    const page = filters.page
    const limit = filters.limit

    const [rows, totalItems] = await Promise.all([
      this.prisma.plan.findMany({
        where,
        skip: ((page ?? 1) - 1) * (limit ?? 10),
        take: limit ?? 10,
        orderBy: orderBy.length > 0 ? orderBy : undefined,
        // orderBy,
        // select,
      }),
      this.prisma.plan.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / (limit ?? 10));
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
    return { data, totalItems, currentPage: filters.page ?? 1, totalPages };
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
    try {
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
      return new (require('../../domain/entity/MasterPlanEntity').MasterPlanEntity)(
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
    } catch (err: any) {
      if (err.code === 'P2025') {
        const { HttpException, NotFoundException } = require('@nestjs/common');
        throw new (NotFoundException || HttpException)(`Master plan with id ${entity.planCd} not found`, 404);
      }
      throw err;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.plan.delete({ where: { planCd: id } });
    } catch (err: any) {
      if (err.code === 'P2025') {
        // Prisma: No record found
        const { HttpException, NotFoundException } = require('@nestjs/common');
        throw new (NotFoundException || HttpException)(`Master plan with id ${id} not found`, 404);
      }
      throw err;
    }
    return;
  }
}
