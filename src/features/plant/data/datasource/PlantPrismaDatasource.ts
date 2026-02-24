// src/features/plant/data/datasource/PlantPrismaDatasource.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/services/prisma.service';
import { PlantEntity } from '../../domain/entity/PlantEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from '@/core/domain/DataTransferObject';

import { PrismaWhereUtil } from '@/core/utils/prisma-where.util';
import { PrismaSortUtil } from '@/core/utils/prisma-sort.util';

@Injectable()
export class PlantPrismaDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<PlantEntity>> {
    try {
      const where: any = {};
      const orderBy: any[] = [];

      // Handle quickSearch and search combination
      if (filters.quickSearch && filters.search) {
        // Combine quickSearch with advanced search using AND
        const quickSearchClause = {
          OR: [
            // { plantId: { contains: filters.quickSearch, mode: 'insensitive' } },
            { plantNm: { contains: filters.quickSearch, mode: 'insensitive' } },
          ],
        };

        const searchClause = PrismaWhereUtil.buildWhere(filters.search);
        where.AND = [quickSearchClause, searchClause];
      } else if (filters.quickSearch) {
        // Only quickSearch
        where.OR = [
          { plantId: { contains: filters.quickSearch, mode: 'insensitive' } },
          { plantNm: { contains: filters.quickSearch, mode: 'insensitive' } },
        ];
      } else if (filters.search) {
        // Only advanced search
        const searchClause = PrismaWhereUtil.buildWhere(filters.search);
        Object.assign(where, searchClause);
      }

      if (filters.sort) {
        const prismaSort = PrismaSortUtil.buildOrderBy(filters.sort);
        orderBy.push(...prismaSort);
      }

      const page = filters.page;
      const limit = filters.limit;

      const [rows, totalItems] = await Promise.all([
        this.prisma.tmsPlant.findMany({
          where,
          skip: ((page ?? 1) - 1) * (limit ?? 10),
          take: limit ?? 10,
          orderBy: orderBy.length > 0 ? orderBy : undefined,
          // select,
        }),
        this.prisma.tmsPlant.count({ where }),
      ]);

      const totalPages = Math.ceil(totalItems / (limit ?? 10));
      const data = rows.map(
        (row) =>
          new PlantEntity(
            row.plantId,
            row.companyId,
            row.plantNm,
            row.createdBy,
            row.createdDt,
            row.changedBy,
            row.changedDt,
          ),
      );
      return { data, totalItems, currentPage: filters.page ?? 1, totalPages };
    } catch (error) {
      console.error('💥 Critical error in findAll method:', error);
      console.error('Stack trace:', error.stack);
      throw error;
    }
  }

  async findById(id: string): Promise<PlantEntity | null> {
    const row = await this.prisma.tmsPlant.findUnique({
      where: { plantId: id },
    });
    if (!row) return null;
    return new PlantEntity(
      row.plantId,
      row.companyId,
      row.plantNm,
      row.createdBy,
      row.createdDt,
      row.changedBy,
      row.changedDt,
    );
  }

  async create(entity: PlantEntity): Promise<PlantEntity> {
    const created = await this.prisma.tmsPlant.create({
      data: {
        plantId: entity.plantId,
        companyId: entity.companyId,
        plantNm: entity.plantNm,
        createdBy: entity.createdBy,
        createdDt: entity.createdDt,
        changedBy: entity.changedBy,
        changedDt: entity.changedDt,
      },
    });
    return new PlantEntity(
      created.plantId,
      created.companyId,
      created.plantNm,
      created.createdBy,
      created.createdDt,
      created.changedBy,
      created.changedDt,
    );
  }

  async update(entity: PlantEntity): Promise<PlantEntity> {
    try {
      const updated = await this.prisma.tmsPlant.update({
        where: { plantId: entity.plantId },
        data: {
          plantNm: entity.plantNm,
          // createdBy, createdDt, changedBy, changedDt biasanya tidak diupdate
        },
      });
      return new (require('../../domain/entity/PlantEntity').PlantEntity)(
        updated.plantId,
        updated.companyId,
        updated.plantNm,
        updated.createdBy,
        updated.createdDt,
        updated.changedBy,
        updated.changedDt,
      );
    } catch (err: any) {
      if (err.code === 'P2025') {
        const { HttpException, NotFoundException } = require('@nestjs/common');
        throw new (NotFoundException || HttpException)(
          `Plant with id ${entity.plantId} not found`,
          404,
        );
      }
      throw err;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.tmsPlant.delete({ where: { plantId: id } });
    } catch (err: any) {
      if (err.code === 'P2025') {
        // Prisma: No record found
        const { HttpException, NotFoundException } = require('@nestjs/common');
        throw new (NotFoundException || HttpException)(
          `Plant with id ${id} not found`,
          404,
        );
      }
      throw err;
    }
    return;
  }
}
