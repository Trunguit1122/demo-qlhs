import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  IsBoolean,
  IsArray,
  IsEnum,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StudentGrade } from '../../../types/common.types';

class ScheduleDto {
  @ApiProperty({ description: 'Day of week (0-6, Sunday to Saturday)' })
  @IsNumber()
  @Min(0)
  dayOfWeek: number;

  @ApiProperty({ description: 'Start time (HH:mm)', example: '14:00' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({ description: 'End time (HH:mm)', example: '16:00' })
  @IsString()
  @IsNotEmpty()
  endTime: string;
}

export class CreateSubjectDto {
  @ApiProperty({ description: 'Subject name', example: 'Mathematics' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Subject code', example: 'MATH_8' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Subject description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ 
    description: 'Available for grades',
    enum: StudentGrade,
    isArray: true,
    example: [StudentGrade.GRADE_8, StudentGrade.GRADE_9]
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsEnum(StudentGrade, { each: true })
  availableForGrades: StudentGrade[];

  @ApiProperty({ description: 'Fee per month', minimum: 0, example: 500000 })
  @IsNumber()
  @Min(0)
  feePerMonth: number;

  @ApiPropertyOptional({ description: 'Is subject active', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @ApiPropertyOptional({ description: 'Teacher ID' })
  @IsOptional()
  @IsString()
  teacher?: string;

  @ApiPropertyOptional({ 
    description: 'Class schedule',
    type: [ScheduleDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleDto)
  schedule?: ScheduleDto[];

  @ApiPropertyOptional({ description: 'Maximum students', default: 20 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxStudents?: number = 20;
}
