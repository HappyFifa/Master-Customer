import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../../generated/prisma'; // Path relatif agar runtime Node.js menemukan modul dengan benar

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }
}