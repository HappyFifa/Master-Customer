import { Module } from '@nestjs/common';
import { TodoController } from './presentation/todo.controller';
import { TodoService } from './core/todo.service';

@Module({
  controllers: [TodoController],
  providers: [TodoService]
})
export class TodoModule {}
