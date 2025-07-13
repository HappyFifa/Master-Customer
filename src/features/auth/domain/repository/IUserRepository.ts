import { CompanyEntity, UserEntity as Entity } from "../entity/UserEntity";

export abstract class IUserRepository {
  abstract findByUsername(email: string): Promise<Entity | null> ;
  abstract create(user: CompanyEntity): Promise<CompanyEntity> 
}
