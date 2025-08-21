import {
  IsString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StudentGrade, StudentStatus } from '../../../types/common.types';

class EmergencyContactDto {
  @ApiProperty({ description: 'Emergency contact name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Relationship to student' })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({ description: 'Emergency contact phone' })
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class CreateStudentDto {
  @ApiProperty({ description: 'Student full name', example: 'Nguyen Van A' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ description: 'Student email', example: 'student@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ 
    description: 'Student grade', 
    enum: StudentGrade,
    example: StudentGrade.GRADE_8 
  })
  @IsEnum(StudentGrade)
  grade: StudentGrade;

  @ApiProperty({ description: 'Student phone number' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ description: 'Date of birth', example: '2010-05-15' })
  @IsDateString()
  dateOfBirth: Date;

  @ApiProperty({ description: 'Student address' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiPropertyOptional({ 
    description: 'Student status',
    enum: StudentStatus,
    default: StudentStatus.ACTIVE 
  })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  // Parent Information
  @ApiProperty({ description: 'Parent name' })
  @IsString()
  @IsNotEmpty()
  parentName: string;

  @ApiProperty({ description: 'Parent phone number' })
  @IsString()
  @IsNotEmpty()
  parentPhone: string;

  @ApiPropertyOptional({ description: 'Parent email' })
  @IsOptional()
  @IsEmail()
  parentEmail?: string;

  @ApiPropertyOptional({ description: 'Parent address' })
  @IsOptional()
  @IsString()
  parentAddress?: string;

  // Academic Information
  @ApiPropertyOptional({ 
    description: 'Subject IDs to enroll',
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enrolledSubjects?: string[];

  @ApiPropertyOptional({ description: 'Enrollment date' })
  @IsOptional()
  @IsDateString()
  enrollmentDate?: Date;

  // Additional Information
  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Emergency contact information' })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmergencyContactDto)
  emergencyContact?: EmergencyContactDto;

  @ApiPropertyOptional({ description: 'Total fee paid', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalFeePaid?: number;

  @ApiPropertyOptional({ description: 'Outstanding fees', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  outstandingFees?: number;
}
