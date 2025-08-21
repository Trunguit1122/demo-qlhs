import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Subject, SubjectDocument } from './schemas/subject.schema';
import { Student, StudentDocument } from '../students/schemas/student.schema';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@Injectable()
export class SubjectsService {
  constructor(
    @InjectModel(Subject.name) private subjectModel: Model<SubjectDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async create(createSubjectDto: CreateSubjectDto): Promise<Subject> {
    // Check if code already exists
    const existingSubject = await this.subjectModel.findOne({
      code: createSubjectDto.code,
    });

    if (existingSubject) {
      throw new ConflictException('Subject code already exists');
    }

    const subject = new this.subjectModel(createSubjectDto);
    return subject.save();
  }

  async findAll(grade?: number, isActive?: boolean) {
    const filter: any = {};
    
    if (grade) {
      filter.availableForGrades = grade;
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    return this.subjectModel
      .find(filter)
      .populate('teacher', 'fullName email')
      .sort({ name: 1 });
  }

  async findOne(id: string): Promise<Subject> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid subject ID');
    }

    const subject = await this.subjectModel
      .findById(id)
      .populate('teacher', 'fullName email phoneNumber')
      .populate('enrolledStudents', 'fullName grade email')
      .lean();

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return subject;
  }

  async update(id: string, updateSubjectDto: UpdateSubjectDto): Promise<Subject> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid subject ID');
    }

    const existingSubject = await this.subjectModel.findById(id);
    if (!existingSubject) {
      throw new NotFoundException('Subject not found');
    }

    // Check code uniqueness if code is being updated
    if (updateSubjectDto.code && updateSubjectDto.code !== existingSubject.code) {
      const codeExists = await this.subjectModel.findOne({
        code: updateSubjectDto.code,
        _id: { $ne: id },
      });
      
      if (codeExists) {
        throw new ConflictException('Subject code already exists');
      }
    }

    const updatedSubject = await this.subjectModel
      .findByIdAndUpdate(id, updateSubjectDto, { new: true })
      .populate('teacher', 'fullName email phoneNumber')
      .populate('enrolledStudents', 'fullName grade email');

    if (!updatedSubject) {
      throw new NotFoundException('Subject not found');
    }

    return updatedSubject;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid subject ID');
    }

    const subject = await this.subjectModel.findById(id);
    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    // Check if students are enrolled
    if (subject.enrolledStudents?.length > 0) {
      throw new BadRequestException('Cannot delete subject with enrolled students');
    }

    await this.subjectModel.findByIdAndDelete(id);
  }

  async getStatistics() {
    const [
      totalSubjects,
      activeSubjects,
      gradeStats,
      enrollmentStats,
    ] = await Promise.all([
      this.subjectModel.countDocuments(),
      this.subjectModel.countDocuments({ isActive: true }),
      this.getGradeStatistics(),
      this.getEnrollmentStatistics(),
    ]);

    return {
      totalSubjects,
      activeSubjects,
      inactiveSubjects: totalSubjects - activeSubjects,
      gradeStats,
      enrollmentStats,
    };
  }

  // Private helper methods
  private async getGradeStatistics() {
    return this.subjectModel.aggregate([
      { $unwind: '$availableForGrades' },
      { $group: { _id: '$availableForGrades', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      {
        $project: {
          grade: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);
  }

  private async getEnrollmentStatistics() {
    return this.subjectModel.aggregate([
      {
        $project: {
          name: 1,
          enrolledCount: { $size: '$enrolledStudents' },
          maxStudents: 1,
          utilization: {
            $multiply: [
              { $divide: [{ $size: '$enrolledStudents' }, '$maxStudents'] },
              100,
            ],
          },
        },
      },
      { $sort: { enrolledCount: -1 } },
      { $limit: 10 },
    ]);
  }
}
