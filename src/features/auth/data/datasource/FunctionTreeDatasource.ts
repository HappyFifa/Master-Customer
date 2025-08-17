import { Injectable } from '@nestjs/common';
import { MenuEntity } from '../../domain/entity/MenuEntity';
import { PrismaService } from '@/core/services/prisma.service';

@Injectable()
export class FunctionTreeDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async getFunctionTreeOptimized(): Promise<MenuEntity[]> {
    try {
      const result = await this.prisma.$queryRaw`SELECT * FROM core.get_function_tree_optimized()` as MenuEntity[];
      return result;
    } catch (error) {
      console.error('Error calling get_function_tree_optimized:', error);
      throw error;
    }
  }
}