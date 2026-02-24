import { Injectable } from '@nestjs/common';
import { MenuEntity } from '../../domain/entity/MenuEntity';
import { PrismaService } from '@/core/services/prisma.service';

@Injectable()
export class FunctionTreeDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async getFunctionTreeOptimized(): Promise<MenuEntity[]> {
    try {
      const result = (await this.prisma
        .$queryRaw`SELECT * FROM core.rbac_menu()`) as any[];

      // Extract the actual menu data from the stored procedure result
      // The stored procedure returns data wrapped in 'get_function_tree_optimized' column
      if (
        result &&
        result.length > 0 &&
        result[0].get_function_tree_optimized
      ) {
        return result[0].get_function_tree_optimized as MenuEntity[];
      }

      return result as MenuEntity[];
    } catch (error) {
      console.error('Error calling get_function_tree_optimized:', error);
      throw error;
    }
  }
}
