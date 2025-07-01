import { Injectable } from "@nestjs/common";
import { MinIOService } from "src/core/services/minio.service";

@Injectable()
export class TestMinioDatasource {
  // This class can be used to implement any datasource logic if needed
  // For now, it serves as a placeholder for future enhancements
  // You can add methods to interact with the MinIO service or any other data source
  private readonly bucket: string;
  constructor(
    private readonly minioClient: MinIOService
  ) {
    // Initialization logic can go here if needed
    this.bucket = process.env.MINIO_BUCKET || "default-bucket";
  }

  async upload(objectName: string, buffer: Buffer, mimeType: string): Promise<string> {
    await this.minioClient.getClient().putObject(this.bucket, objectName, buffer, {
      'Content-Type': mimeType,
    });
    return objectName;
  }

  async getPresignedUrl(objectName: string): Promise<string> {
    return this.minioClient.getClient().presignedGetObject(this.bucket, objectName, 24 * 60 * 60); // 1 day
  }

  async delete(objectName: string): Promise<void> {
    await this.minioClient.getClient().removeObject(this.bucket, objectName);
  }
}