import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Student, StudentDocument } from './schemas/student.schema';
import { Subject, SubjectDocument } from '../subjects/schemas/subject.schema';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';
import { MESSAGES } from '../../common/constants/messages';
import { StudentStatus } from '../../types/common.types';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Subject.name) private subjectModel: Model<SubjectDocument>,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    // Check if email already exists
    const existingStudent = await this.studentModel.findOne({
      email: createStudentDto.email,
    });

    if (existingStudent) {
      throw new ConflictException(MESSAGES.STUDENT.EMAIL_EXISTS);
    }

    // Validate subjects if provided
    if (createStudentDto.enrolledSubjects?.length) {
      await this.validateSubjects(
        createStudentDto.enrolledSubjects,
        createStudentDto.grade,
      );
    }

    const student = new this.studentModel({
      ...createStudentDto,
      enrollmentDate: createStudentDto.enrollmentDate || new Date(),
    });

    const savedStudent = await student.save();

    // Update subject enrollment counts
    if (createStudentDto.enrolledSubjects?.length) {
      await this.updateSubjectEnrollments(
        createStudentDto.enrolledSubjects,
        savedStudent._id as Types.ObjectId,
        'add',
      );
    }

    return savedStudent.populate('enrolledSubjects');
  }

  async findAll(queryDto: StudentQueryDto) {
    const { page, limit, skip, sort } = PaginationUtil.getOptions(queryDto);
    
    // Build filter
    const filter: any = {};
    
    if (queryDto.search) {
      filter.$text = { $search: queryDto.search };
    }
    
    if (queryDto.grade) {
      filter.grade = queryDto.grade;
    }
    
    if (queryDto.status) {
      filter.status = queryDto.status;
    }
    
    if (queryDto.subject) {
      filter.enrolledSubjects = queryDto.subject;
    }

    // Execute queries in parallel
    const [students, total] = await Promise.all([
      this.studentModel
        .find(filter)
        .populate('enrolledSubjects', 'name code')
        .sort(sort as any)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.studentModel.countDocuments(filter),
    ]);

    const pagination = PaginationUtil.getResult(page, limit, total);

    return { students, pagination };
  }

  async findOne(id: string): Promise<Student> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid student ID');
    }

    const student = await this.studentModel
      .findById(id)
      .populate('enrolledSubjects', 'name code feePerMonth')
      .lean();

    if (!student) {
      throw new NotFoundException(MESSAGES.STUDENT.NOT_FOUND);
    }

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid student ID');
    }

    const existingStudent = await this.studentModel.findById(id);
    if (!existingStudent) {
      throw new NotFoundException(MESSAGES.STUDENT.NOT_FOUND);
    }

    // Check email uniqueness if email is being updated
    if (updateStudentDto.email && updateStudentDto.email !== existingStudent.email) {
      const emailExists = await this.studentModel.findOne({
        email: updateStudentDto.email,
        _id: { $ne: id },
      });
      
      if (emailExists) {
        throw new ConflictException(MESSAGES.STUDENT.EMAIL_EXISTS);
      }
    }

    // Handle subject enrollment changes
    if (updateStudentDto.enrolledSubjects) {
      await this.validateSubjects(
        updateStudentDto.enrolledSubjects,
        updateStudentDto.grade || existingStudent.grade,
      );

      // Update subject enrollments
      const currentSubjects = existingStudent.enrolledSubjects.map(id => id.toString());
      const newSubjects = updateStudentDto.enrolledSubjects;

      const toRemove = currentSubjects.filter(id => !newSubjects.includes(id));
      const toAdd = newSubjects.filter(id => !currentSubjects.includes(id));

      if (toRemove.length) {
        await this.updateSubjectEnrollments(toRemove, existingStudent._id as Types.ObjectId, 'remove');
      }
      if (toAdd.length) {
        await this.updateSubjectEnrollments(toAdd, existingStudent._id as Types.ObjectId, 'add');
      }
    }

    const updatedStudent = await this.studentModel
      .findByIdAndUpdate(id, updateStudentDto, { new: true })
      .populate('enrolledSubjects', 'name code feePerMonth');

    if (!updatedStudent) {
      throw new NotFoundException(MESSAGES.STUDENT.NOT_FOUND);
    }

    return updatedStudent;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid student ID');
    }

    const student = await this.studentModel.findById(id);
    if (!student) {
      throw new NotFoundException(MESSAGES.STUDENT.NOT_FOUND);
    }

    // Remove from subject enrollments
    if (student.enrolledSubjects?.length) {
      const subjectIds = student.enrolledSubjects.map(id => id.toString());
      await this.updateSubjectEnrollments(subjectIds, student._id as Types.ObjectId, 'remove');
    }

    await this.studentModel.findByIdAndDelete(id);
  }

  async getStatistics() {
    const [
      totalStudents,
      activeStudents,
      gradeStats,
      statusStats,
      recentEnrollments,
    ] = await Promise.all([
      this.studentModel.countDocuments(),
      this.studentModel.countDocuments({ status: StudentStatus.ACTIVE }),
      this.getGradeStatistics(),
      this.getStatusStatistics(),
      this.getRecentEnrollments(),
    ]);

    return {
      totalStudents,
      activeStudents,
      inactiveStudents: totalStudents - activeStudents,
      gradeStats,
      statusStats,
      recentEnrollments,
    };
  }

  async enrollInSubject(studentId: string, subjectId: string): Promise<Student> {
    const student = await this.findOne(studentId);
    const subject = await this.subjectModel.findById(subjectId);

    if (!subject || !subject.isActive) {
      throw new NotFoundException('Subject not found or inactive');
    }

    // Check if grade is eligible
    if (!subject.availableForGrades.includes(student.grade)) {
      throw new BadRequestException('Student grade not eligible for this subject');
    }

    // Check if already enrolled
    const alreadyEnrolled = student.enrolledSubjects.some(
      id => id.toString() === subjectId,
    );

    if (alreadyEnrolled) {
      throw new ConflictException('Student already enrolled in this subject');
    }

    // Check subject capacity
    if (subject.enrolledStudents.length >= subject.maxStudents) {
      throw new BadRequestException('Subject has reached maximum capacity');
    }

    // Update both student and subject
    await Promise.all([
      this.studentModel.findByIdAndUpdate(
        studentId,
        { $push: { enrolledSubjects: subjectId } },
      ),
      this.subjectModel.findByIdAndUpdate(
        subjectId,
        { $push: { enrolledStudents: studentId } },
      ),
    ]);

    return this.findOne(studentId);
  }

  async unenrollFromSubject(studentId: string, subjectId: string): Promise<Student> {
    await Promise.all([
      this.studentModel.findByIdAndUpdate(
        studentId,
        { $pull: { enrolledSubjects: subjectId } },
      ),
      this.subjectModel.findByIdAndUpdate(
        subjectId,
        { $pull: { enrolledStudents: studentId } },
      ),
    ]);

    return this.findOne(studentId);
  }

  // Private helper methods
  private async validateSubjects(subjectIds: string[], grade: number) {
    const subjects = await this.subjectModel.find({
      _id: { $in: subjectIds },
      isActive: true,
      availableForGrades: grade,
    });

    if (subjects.length !== subjectIds.length) {
      throw new BadRequestException('Some subjects are invalid for this grade');
    }
  }

  private async updateSubjectEnrollments(
    subjectIds: string[],
    studentId: Types.ObjectId,
    action: 'add' | 'remove',
  ) {
    const operation = action === 'add' 
      ? { $push: { enrolledStudents: studentId } }
      : { $pull: { enrolledStudents: studentId } };

    await this.subjectModel.updateMany(
      { _id: { $in: subjectIds } },
      operation,
    );
  }

  private async getGradeStatistics() {
    return this.studentModel.aggregate([
      { $group: { _id: '$grade', count: { $sum: 1 } } },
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

  private async getStatusStatistics() {
    return this.studentModel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      {
        $project: {
          status: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);
  }

  private async getRecentEnrollments() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return this.studentModel
      .find({ 
        enrollmentDate: { $gte: thirtyDaysAgo },
        status: StudentStatus.ACTIVE 
      })
      .select('fullName grade enrollmentDate')
      .sort({ enrollmentDate: -1 })
      .limit(10)
      .lean();
  }
}
