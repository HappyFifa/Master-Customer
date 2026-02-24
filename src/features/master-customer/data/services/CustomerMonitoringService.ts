// src/features/master-customer/data/services/CustomerMonitoringService.ts
import { Injectable, Logger } from '@nestjs/common';

interface RequestMetrics {
  endpoint: string;
  method: string;
  userId?: string;
  timestamp: string;
}

interface PerformanceMetrics {
  operation: string;
  duration: number;
  success: boolean;
  timestamp: string;
}

@Injectable()
export class CustomerMonitoringService {
  private readonly logger = new Logger(CustomerMonitoringService.name);
  private requestCount = 0;
  private errorCount = 0;
  private performanceData: PerformanceMetrics[] = [];
  private startTime = Date.now();

  logRequest(endpoint: string, method: string, userId?: string): void {
    this.requestCount++;
    const metrics: RequestMetrics = {
      endpoint,
      method,
      userId,
      timestamp: new Date().toISOString(),
    };

    this.logger.log({
      event: 'REQUEST',
      ...metrics,
      totalRequests: this.requestCount,
      uptime: this.getUptime(),
    });
  }

  logError(error: Error, context?: unknown): void {
    this.errorCount++;
    this.logger.error({
      event: 'ERROR',
      message: error.message,
      stack: error.stack,
      context,
      totalErrors: this.errorCount,
      timestamp: new Date().toISOString(),
    });
  }

  logPerformance(operation: string, duration: number, success: boolean): void {
    const perfData: PerformanceMetrics = {
      operation,
      duration,
      success,
      timestamp: new Date().toISOString(),
    };

    this.performanceData.push(perfData);

    // Keep only last 100 performance records
    if (this.performanceData.length > 100) {
      this.performanceData.shift();
    }

    this.logger.log({
      event: 'PERFORMANCE',
      ...perfData,
      duration: `${duration}ms`,
    });
  }

  getMetrics() {
    const uptime = this.getUptime();
    const memoryUsage = process.memoryUsage();

    // Calculate average performance
    const avgDuration =
      this.performanceData.length > 0
        ? this.performanceData.reduce((sum, p) => sum + p.duration, 0) /
          this.performanceData.length
        : 0;

    return {
      service: 'master-customer',
      uptime,
      requests: {
        total: this.requestCount,
        errors: this.errorCount,
        success: this.requestCount - this.errorCount,
        successRate:
          this.requestCount > 0
            ? (
                ((this.requestCount - this.errorCount) / this.requestCount) *
                100
              ).toFixed(2) + '%'
            : '100%',
      },
      performance: {
        averageResponseTime: `${avgDuration.toFixed(2)}ms`,
        recordsTracked: this.performanceData.length,
      },
      memory: {
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)} MB`,
      },
      cpu: process.cpuUsage(),
      timestamp: new Date().toISOString(),
    };
  }

  private getUptime(): string {
    const seconds = Math.floor((Date.now() - this.startTime) / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  }

  async trackOperation<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    let success = false;

    try {
      const result = await fn();
      success = true;
      return result;
    } catch (error) {
      this.logError(error as Error, { operation });
      throw error;
    } finally {
      const duration = Date.now() - start;
      this.logPerformance(operation, duration, success);
    }
  }
}
