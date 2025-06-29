// File: src/features/test-message/test-message.service.ts

import { Injectable } from "@nestjs/common";
import { CreateTestMessageUseCase } from "./domain/usecase/CreateTestMessageUsecase";
import { CreateTestMessageDto, TestMessageEntity as Entity} from "./domain/entity/TestMessageEntity";
import { GetAllTestMessageUseCase } from "./domain/usecase/GetAllTestMessageUsecase";

@Injectable()
export class TestMessageService {
  // This service can be used to handle business logic related to test messages.
  // It can include methods for creating, updating, deleting, and retrieving messages.
  // For now, it serves as a placeholder for future service interactions.
    constructor(
        private readonly createTestMessageUseCase: CreateTestMessageUseCase,
        private readonly getAllTestMessageUseCase: GetAllTestMessageUseCase,
        // Assuming you have a use case for finding by ID
        // You can inject repositories or data sources here if needed
    ) {}
  
  async create(req: CreateTestMessageDto): Promise<void> {
    // Logic to create a test message
    await this.createTestMessageUseCase.execute(req);
  }

  async getAll(): Promise<Entity[] | null> {
    // Logic to find a test message by ID
    return await this.getAllTestMessageUseCase.execute();
  }
}