import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client'; // Path relatif agar runtime Node.js menemukan modul dengan benar

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }
}