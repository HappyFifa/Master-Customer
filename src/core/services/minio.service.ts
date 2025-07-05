import { Injectable } from "@nestjs/common";

@Injectable()
export class MinIOService {
  private readonly minioClient: any;

  constructor() {
    const Minio = require("minio");
    this.minioClient = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || "localhost",
      port: parseInt(process.env.MINIO_PORT || "9000", 10),
      useSSL: process.env.MINIO_USE_SSL === "true",
      accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
      secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
    });
    // this.minioClient.setBucketName(process.env.MINIO_BUCKET_NAME || "my-bucket");
  }

  getClient() {
    
    return this.minioClient;
  }
}