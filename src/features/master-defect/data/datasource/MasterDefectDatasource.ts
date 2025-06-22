// features/master-defect/data/datasource/MasterDefectDatasource.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/services/prisma.service';
import { MasterDefectEntity as Entity} from '../../domain/entity/MasterDefectEntity';
import { Prisma } from 'generated/prisma';

@Injectable()
export class MasterDefectDatasource {
  constructor(private readonly prisma: PrismaService) {}

  // ✅ Get all
  async findAll(): Promise<Entity[]> {
    return this.prisma.$queryRaw<Entity[]>(Prisma.sql`SELECT * FROM M_DFCT`);
  }

  // ✅ Get by DFCT_ID
  async findById(dfctId: number): Promise<Entity | null> {
    const result = await this.prisma.$queryRaw<Entity[]>(
      Prisma.sql`SELECT * FROM M_DFCT WHERE DFCT_ID = ${dfctId}`
    );
    return result[0] ?? null;
  }

  // ✅ Create new (example: insert raw SQL)
  async create(data: {
    AREA_ID: number;
    DFCT_ID: number;
    IDFCTNO?: number;
    IDFCT?: string;
    rowguid: string;
  }): Promise<void> {
    await this.prisma.$executeRawUnsafe(`
      INSERT INTO M_DFCT (AREA_ID, DFCT_ID, IDFCTNO, IDFCT, rowguid)
      VALUES (${data.AREA_ID}, ${data.DFCT_ID}, ${data.IDFCTNO ?? 'NULL'}, '${data.IDFCT ?? ''}', '${data.rowguid}')
    `);
  }

  // ✅ Update by DFCT_ID (example: update IDFCT)
  async update(dfctId: number, update: { IDFCT?: string }): Promise<void> {
    await this.prisma.$executeRawUnsafe(`
      UPDATE M_DFCT
      SET IDFCT = '${update.IDFCT ?? ''}'
      WHERE DFCT_ID = ${dfctId}
    `);
  }

  // ✅ Delete by DFCT_ID
  async delete(dfctId: number): Promise<void> {
    await this.prisma.$executeRawUnsafe(`
      DELETE FROM M_DFCT
      WHERE DFCT_ID = ${dfctId}
    `);
  }
}
