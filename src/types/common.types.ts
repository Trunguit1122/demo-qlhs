// Base Entity Type
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Student Related Types
export enum StudentGrade {
  GRADE_6 = 6,
  GRADE_7 = 7,
  GRADE_8 = 8,
  GRADE_9 = 9,
}

export enum StudentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  GRADUATED = 'graduated',
  SUSPENDED = 'suspended',
}

export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

// Subject Related Types
export interface Subject {
  id: string;
  name: string;
  code: string;
  grade: StudentGrade[];
  description?: string;
}

// Authentication Types
export interface JwtPayload {
  sub: string;
  username: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface LoginResponse extends ApiResponse<{
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    username: string;
    role: UserRole;
    fullName: string;
  };
}> {}

// Query Types
export interface BaseQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface StudentQuery extends BaseQuery {
  grade?: StudentGrade;
  status?: StudentStatus;
  subject?: string;
}

// Utility Types for DTOs
export type CreateEntity<T> = Omit<T, keyof BaseEntity>;
export type UpdateEntity<T> = Partial<CreateEntity<T>>;
