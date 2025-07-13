// File: src/features/test-message/test-message.module.ts

import { Module } from "@nestjs/common";
import { TestMessageController } from "./test-message.controller";
import { TestMessageService } from "./test-message.service";
import { RedisService } from "../../core/services/redis.service";
import { TestMessageDatasource } from "./data/datasource/TestMessageDatasource";
import { TestMessageRepository } from "./domain/repository/TestMessageRepository";
import { CreateTestMessageUseCase } from "./domain/usecase/CreateTestMessageUsecase";
import { GetAllTestMessageUseCase } from "./domain/usecase/GetAllTestMessageUsecase";

@Module({
    controllers: [TestMessageController],
    providers: [
        RedisService,
        TestMessageDatasource,
        {
            provide: 'ITestMessageRepository',
            useClass: TestMessageRepository,
        },
        CreateTestMessageUseCase,
        GetAllTestMessageUseCase,
        TestMessageService
    ],
    exports: [TestMessageService],
})
export class TestMessageModule {}