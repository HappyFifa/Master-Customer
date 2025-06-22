// File : src/features/master-defect/data/datasource/MasterDefectDatasource.ts

import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/services/prisma.service';
import { MasterDefectEntity as Entity } from '../../domain/entity/MasterDefectEntity';
import { Prisma } from 'generated/prisma';
import { PagingDataResponse } from 'src/core/domain/DataTransferObject';

@Injectable()
export class MasterDefectDatasource {
  constructor(private readonly prisma: PrismaService) {}

  // findAll pakai Prisma ORM, biar gampang filter, sort, include relations:
async findAll(page = 1, limit = 10): Promise<PagingDataResponse<Entity>> {
  try {
    const [rows, totalItems] = await this.prisma.$transaction([
      this.prisma.masterDefect.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { DFCT_ID: 'asc' },
      }),
      this.prisma.masterDefect.count(),
    ]);

    const totalPages = Math.ceil(totalItems / limit);
    
    // Map to Entity type to handle null to undefined conversion
    const entities: Entity[] = rows.map(row => ({
      ...row,
      IDFCTNO: row.IDFCTNO ?? undefined,
      IDFCT: row.IDFCT ?? undefined
    }));

    return {
      data: entities,
      message: `Found ${entities.length} defect(s)`,
      currentPage: page,
      totalItems,
      totalPages,
    };
  } catch (err) {
    throw new InternalServerErrorException('Failed to fetch master defects');
  }
}

  // findById sebaiknya return Entity saja, bukan PagingDataResponse
  async findById(dfctId: number): Promise<Entity> {
    try {
      const result = await this.prisma.$queryRaw<Entity[]>(
        Prisma.sql`SELECT * FROM M_DFCT WHERE DFCT_ID = ${dfctId}`,
      );

      if (!result[0]) {
        throw new NotFoundException(`Defect with ID ${dfctId} not found`);
      }

      return result[0];
    } catch (err) {
      throw new InternalServerErrorException(
        `Failed to fetch defect with ID ${dfctId}`,
      );
    }
  }

  // ✅ Create - parameterized to avoid injection
  async create(data: {
    AREA_ID: number;
    DFCT_ID: number;
    IDFCTNO?: number;
    IDFCT?: string;
    rowguid: string;
  }): Promise<void> {
    try {
      await this.prisma.$executeRaw(
        Prisma.sql`
          INSERT INTO M_DFCT (AREA_ID, DFCT_ID, IDFCTNO, IDFCT, rowguid)
          VALUES (${data.AREA_ID}, ${data.DFCT_ID}, ${data.IDFCTNO ?? null}, ${data.IDFCT ?? null}, ${data.rowguid})
        `,
      );
    } catch (err) {
      throw new InternalServerErrorException('Failed to create master defect');
    }
  }

  // ✅ Update - parameterized
  async update(dfctId: number, update: { IDFCT?: string }): Promise<void> {
    try {
      await this.prisma.$executeRaw(
        Prisma.sql`
          UPDATE M_DFCT
          SET IDFCT = ${update.IDFCT ?? null}
          WHERE DFCT_ID = ${dfctId}
        `,
      );
    } catch (err) {
      throw new InternalServerErrorException(
        `Failed to update defect with ID ${dfctId}`,
      );
    }
  }

  // ✅ Delete - parameterized
  async delete(dfctId: number): Promise<void> {
    try {
      await this.prisma.$executeRaw(
        Prisma.sql`
          DELETE FROM M_DFCT
          WHERE DFCT_ID = ${dfctId}
        `,
      );
    } catch (err) {
      throw new InternalServerErrorException(
        `Failed to delete defect with ID ${dfctId}`,
      );
    }
  }
}
