import { Injectable } from '@nestjs/common';

@Injectable()
export class TodoService {
  private todos = [{ id: 1, title: 'Belajar NestJS' }];

  findAll() {
    return this.todos;
  }
}
