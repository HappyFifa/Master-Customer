import { CompanyEntity, UserEntity as Entity } from '../entity/UserEntity';

export abstract class IRegisterRepository {
  abstract create(user: CompanyEntity): Promise<CompanyEntity>;
}
