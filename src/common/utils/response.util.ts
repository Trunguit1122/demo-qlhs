import { ApiResponse, PaginatedResponse } from '../../types/common.types';
import { PaginationResult } from './pagination.util';

export class ResponseUtil {
  static success<T>(
    data?: T,
    message?: string,
  ): ApiResponse<T> {
    return {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  static error(
    message: string,
    errors?: string[],
  ): ApiResponse<null> {
    return {
      success: false,
      data: null,
      message,
      errors,
      timestamp: new Date().toISOString(),
    };
  }

  static paginated<T>(
    data: T[],
    pagination: PaginationResult,
    message?: string,
  ): PaginatedResponse<T> {
    return {
      success: true,
      data,
      message,
      pagination,
      timestamp: new Date().toISOString(),
    };
  }
}
