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
