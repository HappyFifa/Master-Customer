// domain/repository/minio.repository.ts
export interface ITestMinioRepository {
  uploadObject(
    objectName: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string>;
  getObjectUrl(objectName: string): Promise<string>;
  deleteObject(objectName: string): Promise<void>;
}
