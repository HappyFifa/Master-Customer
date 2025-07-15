import { CompanyEntity, UserEntity as Entity } from "../entity/UserEntity";

export abstract class IUserRepository {
  abstract findByUsername(email: string): Promise<Entity | null> ;
  abstract findByCompanyEmail(companyEmail: string): Promise<CompanyEntity | null>;
  abstract findByUserEmail(userEmail: string): Promise<boolean>;
  abstract findById(userId: string): Promise<Entity | null>;
  abstract create(user: CompanyEntity): Promise<CompanyEntity> 
}
