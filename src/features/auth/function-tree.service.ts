// File: src/features/auth/function-tree.service.ts

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GetFunctionTreeUsecase } from './domain/usecase/GetFunctionTreeUsecase';
import { MenuEntity } from './domain/entity/MenuEntity';

@Injectable()
export class FunctionTreeService {
  constructor(
    private readonly getFunctionTreeUsecase: GetFunctionTreeUsecase,
  ) {}

  async getFunctionTree(): Promise<MenuEntity[]> {
    try {
      const functionTree = await this.getFunctionTreeUsecase.execute();
      return functionTree;
    } catch (error) {
      console.error('FunctionTreeService.getFunctionTree error:', error);
      throw new InternalServerErrorException(
        'Unable to retrieve function tree',
      );
    }
  }
}
