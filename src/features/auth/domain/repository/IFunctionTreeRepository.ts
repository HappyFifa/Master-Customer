import { MenuEntity } from '../entity/MenuEntity';

export abstract class IFunctionTreeRepository {
  abstract getFunctionTreeOptimized(): Promise<MenuEntity[]>;
}
