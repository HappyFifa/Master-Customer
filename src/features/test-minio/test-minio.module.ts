import { Module } from "@nestjs/common";
import { TestMinioController } from "./test-minio.controller";
import { AuthModule } from "../auth/auth.module";
import { TestMinioService } from "./test-minio.service";
import { TestMinioUploadObjectUsecase } from "./domain/usecase/TestMinioUploadObjectUsecase";
import { TestMinioGetObjectUrlUsecase } from "./domain/usecase/TestMinioGetObjectUrlUsecase";
import { TestMinioDeleteObjectUsecase } from "./domain/usecase/TestMinioDeleteObjectUsecase";
import { TestMinioRepository } from "./domain/repository/TestMinioRepository";
import { TestMinioDatasource } from "./data/datasource/TestMinioDatasource";
import { MinIOService } from "../../core/services/minio.service";
import { AuthModule } from "../auth/auth.module";

@Module({
    imports: [AuthModule],
    controllers: [TestMinioController],
    providers: [
        MinIOService,
        TestMinioDatasource,
        {
            provide: 'ITestMinioRepository',
            useClass: TestMinioRepository, // Assuming this is the repository implementation
        },
        TestMinioUploadObjectUsecase, 
        TestMinioGetObjectUrlUsecase, 
        TestMinioDeleteObjectUsecase,
        TestMinioService
    ],

})
export class TestMinioModule {}