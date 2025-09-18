// src/features/customer/data/datasource/CustomerPrismaDatasource.ts
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/services/prisma.service';
import { CustomerEntity } from '../../domain/entity/MasterCustomerEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from '@/core/domain/DataTransferObject';
import { PrismaWhereUtil } from '@/core/utils/prisma-where.util';
import { PrismaSortUtil } from '@/core/utils/prisma-sort.util';

@Injectable()
export class CustomerPrismaDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<CustomerEntity>> {
    try {
      const where: any = {};
      const orderBy: any[] = [];

      // Handle quickSearch and search combination
      if (filters.quickSearch && filters.search) {
        // Combine quickSearch with advanced search using AND
        const quickSearchClause = {
          OR: [
            {
              customerId: {
                contains: filters.quickSearch,
                mode: 'insensitive' as const,
              },
            },
            {
              customerNm: {
                contains: filters.quickSearch,
                mode: 'insensitive' as const,
              },
            },
          ],
        };

        const searchClause = PrismaWhereUtil.buildWhere(filters.search);
        where.AND = [quickSearchClause, searchClause];
      } else if (filters.quickSearch) {
        // Only quickSearch
        where.OR = [
          {
            customerId: {
              contains: filters.quickSearch,
              mode: 'insensitive' as const,
            },
          },
          {
            customerNm: {
              contains: filters.quickSearch,
              mode: 'insensitive' as const,
            },
          },
        ];
      } else if (filters.search) {
        // Only advanced search
        const searchClause = PrismaWhereUtil.buildWhere(filters.search);
        Object.assign(where, searchClause);
      }

      // Handle sorting
      if (filters.sort) {
        const prismaSort = PrismaSortUtil.buildOrderBy(filters.sort);
        orderBy.push(...prismaSort);
      }

      const page = filters.page;
      const limit = filters.limit;

      const [rows, totalItems] = await Promise.all([
        this.prisma.tmsCustomer.findMany({
          where,
          skip: ((page ?? 1) - 1) * (limit ?? 10),
          take: limit ?? 10,
          orderBy: orderBy.length > 0 ? orderBy : undefined,
        }),
        this.prisma.tmsCustomer.count({ where }),
      ]);

      const totalPages = Math.ceil(totalItems / (limit ?? 10));
      const data: CustomerEntity[] = rows.map(this.mapToEntity.bind(this));

      return {
        data,
        totalItems,
        currentPage: filters.page ?? 1,
        totalPages,
      };
    } catch (error) {
      console.error('💥 Critical error in findAll method:', error);
      console.error('Stack trace:', (error as Error).stack);
      throw error;
    }
  }

  async findById(id: string): Promise<CustomerEntity | null> {
    const row = await this.prisma.tmsCustomer.findUnique({
      where: { customerId: id },
    });
    if (!row) return null;
    return this.mapToEntity(row);
  }

  private mapToEntity(row: any): CustomerEntity {
    return new CustomerEntity(
      row.customerId,
      row.companyId,
      row.customerNm,
      row.createdBy,
      row.createdDt,
      row.changedBy,
      row.changedDt,
    );
  }

  async create(entity: CustomerEntity): Promise<CustomerEntity> {
    try {
      const created = await this.prisma.tmsCustomer.create({
        data: {
          customerId: entity.customerId,
          companyId: entity.companyId,
          customerNm: entity.customerNm,
          createdBy: entity.createdBy,
          createdDt: entity.createdDt,
          changedBy: entity.changedBy,
          changedDt: entity.changedDt,
        },
      });
      return new CustomerEntity(
        created.customerId,
        created.companyId,
        created.customerNm,
        created.createdBy,
        created.createdDt,
        created.changedBy,
        created.changedDt,
      );
    } catch (error: any) {
      // Handle Prisma unique constraint errors
      if (error.code === 'P2002') {
        const target = (error.meta?.target as string[]) || [];
        if (target.includes('customer_id')) {
          throw new Error(
            `Customer dengan ID '${entity.customerId}' sudah ada`,
          );
        }
        throw new Error('Terjadi konflik data pada field yang harus unik');
      }
      throw error;
    }
  }

  async update(entity: CustomerEntity): Promise<CustomerEntity> {
    try {
      const updated = await this.prisma.tmsCustomer.update({
        where: { customerId: entity.customerId },
        data: {
          customerNm: entity.customerNm,
          changedBy: entity.changedBy,
          changedDt: entity.changedDt,
          // customerId, companyId, createdBy, createdDt biasanya tidak diupdate
        },
      });
      return new CustomerEntity(
        updated.customerId,
        updated.companyId,
        updated.customerNm,
        updated.createdBy,
        updated.createdDt,
        updated.changedBy,
        updated.changedDt,
      );
    } catch (err: any) {
      if (err.code === 'P2025') {
        throw new Error('Customer tidak ditemukan');
      }
      throw err;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.tmsCustomer.delete({
        where: { customerId: id },
      });
    } catch (err: any) {
      if (err.code === 'P2025') {
        throw new Error('Customer tidak ditemukan');
      }
      throw err;
    }
  }
}
