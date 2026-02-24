import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client'; // Ganti import ke package resmi

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }
}
