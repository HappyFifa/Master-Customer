import { UserEntity as Entity} from "../entity/user.entity";

export interface IUserRepository {
  findByUsername(username: string): Promise<Entity | null>;
  create(user: Entity): Promise<Entity>;
}
