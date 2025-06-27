// File: src/features/auth/domain/entity/UserEntity.ts
// This file defines the UserEntity class, which represents a user in the system.
// It includes properties such as id, username, password, and role.
// The class can be used to create user objects that can be stored in a database or used
// in application logic.

export class UserEntity {
  // constructor(
  //   public readonly id: number,
  //   public readonly username: string,
  //   public readonly password: string,
  //   public readonly role: 'admin' | 'user' | 'guest'
  // ) {}

    id: number;
    username: string;
    password: string;
    role: 'admin' | 'user' | 'guest';
}
