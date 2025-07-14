import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string | string[];
    let error: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || exception.message;
        error = responseObj.error || exception.name;
      } else {
        message = exceptionResponse as string;
        error = exception.name;
      }
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';
      error = 'Internal Server Error';

      // Log unexpected errors
      this.logger.error(
        `Unhandled exception: ${exception}`,
        exception instanceof Error ? exception.stack : undefined,
        `${request.method} ${request.url}`,
      );
    }

    // Hide sensitive information in production
    if (process.env.NODE_ENV === 'production' && status === HttpStatus.INTERNAL_SERVER_ERROR) {
      message = 'Internal server error';
    }

    const errorResponse = {
      statusCode: status,
      message: this.sanitizeMessage(message),
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log the error with context
    this.logger.error(
      `HTTP ${status} Error: ${JSON.stringify(errorResponse)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json(errorResponse);
  }

  private sanitizeMessage(message: string | string[]): string | string[] {
    if (Array.isArray(message)) {
      return message.map(msg => this.sanitizeString(msg));
    }
    return this.sanitizeString(message);
  }

  private sanitizeString(str: string): string {
    // Remove sensitive information patterns
    return str
      .replace(/password[=:]\s*[^\s;,]+/gi, 'password=***')
      .replace(/token[=:]\s*[^\s;,]+/gi, 'token=***')
      .replace(/secret[=:]\s*[^\s;,]+/gi, 'secret=***')
      .replace(/key[=:]\s*[^\s;,]+/gi, 'key=***');
  }
}

// Keep the old name for backward compatibility
export class AllExceptionsFilter extends HttpExceptionFilter { }