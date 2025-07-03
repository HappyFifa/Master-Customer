// File : src/features/master-defect/data/datasource/MasterDefectDatasource.ts

import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/services/prisma.service';
import { MasterDefectEntity as Entity } from '../../domain/entity/MasterDefectEntity';
import { PagingDataResponse } from 'src/core/domain/DataTransferObject';
import { v4 as uuid } from 'uuid';
import { MasterDefectFindDto } from '../../presentation/dto/MasterDefectFindDto';

@Injectable()
export class MasterDefectDatasource {
  private readonly logger = new Logger(MasterDefectDatasource.name);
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
      const entities: Entity[] = rows.map(
        (row) =>
          new Entity(
            row.AREA_ID,
            row.DFCT_ID,
            row.rowguid,
            row.IDFCTNO ?? undefined,
            row.IDFCT ?? undefined,
          ),
      );

      return {
        data: entities,
        message: `Found ${entities.length} defect(s)`,
        currentPage: page,
        totalItems,
        totalPages,
      };
    } catch (err) {
      this.logger.error(`Failed to fetch defect`, err.stack);
      throw new InternalServerErrorException('Failed to fetch master defects');
    }
  }

  // findById sebaiknya return Entity saja, bukan PagingDataResponse
  async findById(req:MasterDefectFindDto): Promise<Entity> {
    try {
      const result = await this.prisma.masterDefect.findUnique({
        where: {
          AREA_ID_DFCT_ID_IDFCTNO: {
            AREA_ID: req.areaId, // Assuming AREA_ID is always 1 for this example
            DFCT_ID: req.dfctId,
            IDFCTNO: req.idfctNo ?? 0, // Provide a default value if idfctNo is undefined
          },
        },
      });
      if (!result) {
        throw new NotFoundException(`Defect with ID ${req.dfctId} not found`);
      }
      return new Entity(
        result.AREA_ID,
        result.DFCT_ID,
        result.rowguid,
        result.IDFCTNO ?? undefined,
        result.IDFCT ?? undefined,
      );
    } catch (err) {
      this.logger.error(`Failed to fetch defect`, err.stack);
      throw new InternalServerErrorException(
        `Failed to fetch defect with ID ${req.dfctId}`,
      );
    }
  }

  // ✅ Create - parameterized to avoid injection
  async create(data: Entity): Promise<void> {
    try {
      await this.prisma.masterDefect.create({
        data: {
          AREA_ID: data.areaId,
          DFCT_ID: data.dfctId,
          IDFCTNO: data.idfctNo ?? 0,
          IDFCT: data.idfct ?? null,
          rowguid: uuid(), // Generate new UUID for rowguid
        },
      });
    } catch (err) {
      this.logger.error('Error saat create defect', err);
      throw new InternalServerErrorException('Failed to create master defect');
    }
  }

  // ✅ Update - parameterized
  async update(dfctId: number, update: { idfct?: string }): Promise<void> {
    try {
      await this.prisma.masterDefect.updateMany({
        where: { DFCT_ID: dfctId },
        data: {
          IDFCT: update.idfct ?? null,
        },
      });
    } catch (err) {
      this.logger.error(`Failed to update defect with ID ${dfctId}`, err);
      throw new InternalServerErrorException(
        `Failed to update defect with ID ${dfctId}`,
      );
    }
  }

  // ✅ Delete - parameterized
  async delete(dfctId: number): Promise<void> {
    try {
      await this.prisma.masterDefect.deleteMany({
        where: { DFCT_ID: dfctId },
      });
    } catch (err) {
      this.logger.error(`Failed to delete defect with ID ${dfctId}`, err);
      throw new InternalServerErrorException(
        `Failed to delete defect with ID ${dfctId}`,
      );
    }
  }
}
