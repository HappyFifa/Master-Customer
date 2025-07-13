import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { MinIOService } from '../../../../core/services/minio.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TestMinioDatasource {
  // This class can be used to implement any datasource logic if needed
  // For now, it serves as a placeholder for future enhancements
  // You can add methods to interact with the MinIO service or any other data source
  private readonly bucket: string;
  private readonly logger = new Logger(TestMinioDatasource.name);

  constructor(
    private readonly minioClient: MinIOService,
    private readonly config: ConfigService,
  ) {
    // Initialization logic can go here if needed
    this.bucket = this.config.get<string>('MINIO_BUCKET') || 'default-bucket';
    this.ensureBucketExists().catch((err) => {
      this.logger.error(
        `Error ensuring bucket exists: ${err.message}`,
        err.stack,
      );
    });
  }

  private async ensureBucketExists() {
    try {
      const exists = await this.minioClient
        .getClient()
        .bucketExists(this.bucket);
      if (!exists) {
        this.logger.warn(`Bucket "${this.bucket}" belum ada. Membuat...`);
        await this.minioClient.getClient().makeBucket(this.bucket, 'us-east-1');
        this.logger.log(`✅ Bucket "${this.bucket}" berhasil dibuat.`);
      } else {
        this.logger.log(`✅ Bucket "${this.bucket}" tersedia.`);
      }
    } catch (error) {
      this.logger.error(`Gagal memeriksa bucket "${this.bucket}"`, error.stack);
    }
  }

  async upload(
    objectName: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string> {
    try {
      await this.minioClient
        .getClient()
        .putObject(this.bucket, objectName, buffer, {
          'Content-Type': mimeType,
        });
      this.logger.log(
        `Mengunggah ${objectName} ke bucket ${this.bucket} (${mimeType})`,
      );
      return objectName;
    } catch (error) {
      this.logger.error(`Gagal mengupload file: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Gagal mengunggah file ke MinIO');
    }
  }

  async getPresignedUrl(objectName: string): Promise<string> {
    try {
      await this.minioClient.getClient().statObject(this.bucket, objectName);
      return await this.minioClient
        .getClient()
        .presignedGetObject(this.bucket, objectName, 86400);
    } catch (error: any) {
      const msg = error?.message?.toLowerCase();

      if (msg && msg.includes('does not exist')) {
        this.logger.warn(`File ${objectName} tidak ditemukan.`);
        throw new NotFoundException(`File ${objectName} tidak ditemukan`);
      }

      this.logger.error(
        `Gagal generate URL file: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Gagal generate URL file');
    }
  }

  async delete(objectName: string): Promise<void> {
    try {
      await this.minioClient.getClient().statObject(this.bucket, objectName);
      await this.minioClient.getClient().removeObject(this.bucket, objectName);
    } catch (error: any) {
      const msg = error?.message?.toLowerCase();

      if (msg && msg.includes('does not exist')) {
        this.logger.warn(`File ${objectName} tidak ditemukan saat delete.`);
        throw new NotFoundException(`File ${objectName} tidak ditemukan`);
      }

      this.logger.error(`Gagal menghapus file: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Gagal menghapus file dari MinIO');
    }
  }
}
