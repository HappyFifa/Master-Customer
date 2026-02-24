// context.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AsyncLocalStorage } from 'async_hooks';

export const asyncLocalStorage = new AsyncLocalStorage<Map<string, any>>();

@Injectable()
export class ContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const store = new Map<string, any>();
    asyncLocalStorage.run(store, () => {
      // Simpan data umum untuk tiap request
      store.set(
        'requestId',
        req.headers['x-request-id'] || `req-${Date.now()}`,
      );
      store.set('startTime', Date.now());
      next();
    });
  }
}
