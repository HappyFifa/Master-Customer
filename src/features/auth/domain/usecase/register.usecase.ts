import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/user.repository';
import { UserEntity } from '../entity/user.entity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly repo: IUserRepository,
  ) {}

  async execute(username: string, password: string, role: string) {
    const hash = await bcrypt.hash(password, 10);
    const newUser = new UserEntity(0, username, hash, role as any);
    return this.repo.create(newUser);
  }
}
