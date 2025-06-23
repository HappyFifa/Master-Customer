import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/user.repository';
import { UserEntity } from '../entity/user.entity';

export class LoginUseCase {
  constructor(private readonly repo: IUserRepository) {}

  async execute(username: string, password: string): Promise<UserEntity | null> {
    const user = await this.repo.findByUsername(username);
    if (!user) return null;
    const isMatch = await bcrypt.compare(password, user.password);
    return isMatch ? user : null;
  }
}
