import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ResponseUtil } from '../utils/response.util';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const errorResponse = exception.getResponse();
    const message = 
      typeof errorResponse === 'string' 
        ? errorResponse 
        : (errorResponse as any).message || 'Internal server error';

    const errors = 
      typeof errorResponse === 'object' && 
      Array.isArray((errorResponse as any).message)
        ? (errorResponse as any).message
        : undefined;

    response
      .status(status)
      .json({
        ...ResponseUtil.error(message, errors),
        statusCode: status,
        path: request.url,
      });
  }
}
