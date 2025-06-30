// File :src/features/test-message/domain/entity/TestMessageEntity.ts
// This file defines a simple entity for test messages, which includes an ID, content, and timestamp.
// It is used to represent a message in the system, typically for testing purposes.
// This entity can be extended or modified as needed for more complex use cases.

import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class TestMessageEntity {
  constructor(
    public readonly id: string,
    public readonly content: string,
    public readonly timestamp: number,
  ) {}
}


export class CreateTestMessageDto {
  @IsString()
  id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  content: string;
}