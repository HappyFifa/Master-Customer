// File: src/features/auth/domain/usecase/GetFunctionTreeUsecase.ts
// This file defines the GetFunctionTreeUsecase class, which handles function tree retrieval functionality.
// It uses the function tree repository for data access and returns optimized menu structure.
// It is part of the authentication feature in a NestJS application.

import { IFunctionTreeRepository } from '../repository/IFunctionTreeRepository';
import { MenuEntity } from '../entity/MenuEntity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class GetFunctionTreeUsecase {
  constructor(
    @Inject('IFunctionTreeRepository')
    private readonly repo: IFunctionTreeRepository,
  ) {}

  async execute(): Promise<MenuEntity[]> {
    try {
      const functionTree = await this.repo.getFunctionTreeOptimized();
      console.info('GetFunctionTreeUsecase.execute', {
        treeCount: functionTree?.length || 0,
      });
      return functionTree;
    } catch (error) {
      console.error('GetFunctionTreeUsecase.execute error:', error);
      throw error;
    }
  }
}
