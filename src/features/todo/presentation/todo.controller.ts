import { Controller, Get } from '@nestjs/common';
import { TodoService } from '../core/todo.service';

@Controller('todo')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Get()
  getAll() {
    return this.todoService.findAll();
  }
}
