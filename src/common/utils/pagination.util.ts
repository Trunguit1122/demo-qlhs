import { PAGINATION } from '../constants/pagination';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationResult {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export class PaginationUtil {
  static getOptions(options: PaginationOptions) {
    const page = Math.max(1, options.page || PAGINATION.DEFAULT_PAGE);
    const limit = Math.min(
      PAGINATION.MAX_LIMIT,
      Math.max(1, options.limit || PAGINATION.DEFAULT_LIMIT),
    );
    const skip = (page - 1) * limit;
    const sortBy = options.sortBy || PAGINATION.DEFAULT_SORT_BY;
    const sortOrder = options.sortOrder || PAGINATION.DEFAULT_SORT_ORDER;

    return {
      page,
      limit,
      skip,
      sort: { [sortBy]: sortOrder === 'asc' ? 1 : -1 },
    };
  }

  static getResult(
    page: number,
    limit: number,
    total: number,
  ): PaginationResult {
    const totalPages = Math.ceil(total / limit);
    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}
