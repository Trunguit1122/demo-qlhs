import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../modules/users/schemas/user.schema';
import { Student, StudentDocument } from '../../modules/students/schemas/student.schema';
import { Subject, SubjectDocument } from '../../modules/subjects/schemas/subject.schema';
import { PasswordUtil } from '../../common/utils/password.util';
import { UserRole, StudentGrade, StudentStatus } from '../../types/common.types';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Subject.name) private subjectModel: Model<SubjectDocument>,
  ) {}

  async seedAll() {
    console.log('Starting database seed...');
    
    // Check if data already exists
    const userCount = await this.userModel.countDocuments();
    if (userCount > 0) {
      console.log('Database already seeded');
      return;
    }

    await this.seedUsers();
    await this.seedSubjects();
    await this.seedStudents();
    
    console.log('Database seeding completed!');
  }

  private async seedUsers() {
    console.log('Seeding users...');
    
    const users = [
      {
        username: 'admin',
        email: 'admin@qlhs.com',
        password: await PasswordUtil.hash('admin123'),
        fullName: 'Administrator',
        role: UserRole.ADMIN,
        phoneNumber: '0123456789',
      },
      {
        username: 'teacher01',
        email: 'teacher01@qlhs.com',
        password: await PasswordUtil.hash('teacher123'),
        fullName: 'Nguyen Van A',
        role: UserRole.TEACHER,
        phoneNumber: '0123456788',
      },
      {
        username: 'teacher02',
        email: 'teacher02@qlhs.com',
        password: await PasswordUtil.hash('teacher123'),
        fullName: 'Tran Thi B',
        role: UserRole.TEACHER,
        phoneNumber: '0123456787',
      },
    ];

    await this.userModel.insertMany(users);
    console.log(`Seeded ${users.length} users`);
  }

  private async seedSubjects() {
    console.log('Seeding subjects...');
    
    const teachers = await this.userModel.find({ role: UserRole.TEACHER });
    
    const subjects = [
      {
        name: 'Toán học',
        code: 'MATH_8_9',
        description: 'Toán học lớp 8-9',
        availableForGrades: [StudentGrade.GRADE_8, StudentGrade.GRADE_9],
        feePerMonth: 500000,
        teacher: teachers[0]._id,
        schedule: [
          { dayOfWeek: 1, startTime: '19:00', endTime: '21:00' },
          { dayOfWeek: 3, startTime: '19:00', endTime: '21:00' },
        ],
        maxStudents: 20,
      },
      {
        name: 'Vật lý',
        code: 'PHYSICS_8_9',
        description: 'Vật lý lớp 8-9',
        availableForGrades: [StudentGrade.GRADE_8, StudentGrade.GRADE_9],
        feePerMonth: 450000,
        teacher: teachers[0]._id,
        schedule: [
          { dayOfWeek: 2, startTime: '19:00', endTime: '21:00' },
          { dayOfWeek: 5, startTime: '19:00', endTime: '21:00' },
        ],
        maxStudents: 15,
      },
      {
        name: 'Hóa học',
        code: 'CHEMISTRY_8_9',
        description: 'Hóa học lớp 8-9',
        availableForGrades: [StudentGrade.GRADE_8, StudentGrade.GRADE_9],
        feePerMonth: 450000,
        teacher: teachers[1]._id,
        schedule: [
          { dayOfWeek: 4, startTime: '19:00', endTime: '21:00' },
          { dayOfWeek: 6, startTime: '19:00', endTime: '21:00' },
        ],
        maxStudents: 15,
      },
      {
        name: 'Tiếng Anh',
        code: 'ENGLISH_6_7',
        description: 'Tiếng Anh lớp 6-7',
        availableForGrades: [StudentGrade.GRADE_6, StudentGrade.GRADE_7],
        feePerMonth: 400000,
        teacher: teachers[1]._id,
        schedule: [
          { dayOfWeek: 0, startTime: '8:00', endTime: '10:00' },
          { dayOfWeek: 6, startTime: '8:00', endTime: '10:00' },
        ],
        maxStudents: 25,
      },
    ];

    await this.subjectModel.insertMany(subjects);
    console.log(`Seeded ${subjects.length} subjects`);
  }

  private async seedStudents() {
    console.log('Seeding students...');
    
    const subjects = await this.subjectModel.find();
    const students: any[] = [];

    // Generate 100 students
    for (let i = 1; i <= 100; i++) {
      const grade = [StudentGrade.GRADE_6, StudentGrade.GRADE_7, StudentGrade.GRADE_8, StudentGrade.GRADE_9][Math.floor(Math.random() * 4)];
      const availableSubjects = subjects.filter(s => s.availableForGrades.includes(grade));
      const enrolledSubjects = availableSubjects
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 3) + 1)
        .map(s => s._id);

      students.push({
        fullName: `Học sinh ${i.toString().padStart(3, '0')}`,
        email: `student${i.toString().padStart(3, '0')}@email.com`,
        grade,
        phoneNumber: `098${(1000000 + i).toString().slice(1)}`,
        dateOfBirth: new Date(2008 + (grade - 6), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        address: `Địa chỉ ${i}, Quận ${Math.floor(Math.random() * 12) + 1}, TP.HCM`,
        status: Math.random() > 0.1 ? StudentStatus.ACTIVE : StudentStatus.INACTIVE,
        parentName: `Phụ huynh ${i}`,
        parentPhone: `097${(1000000 + i).toString().slice(1)}`,
        parentEmail: `parent${i.toString().padStart(3, '0')}@email.com`,
        enrolledSubjects,
        enrollmentDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        totalFeePaid: Math.floor(Math.random() * 5000000),
        outstandingFees: Math.floor(Math.random() * 1000000),
        notes: Math.random() > 0.7 ? `Ghi chú cho học sinh ${i}` : undefined,
      });
    }

    await this.studentModel.insertMany(students);
    console.log(`Seeded ${students.length} students`);

    // Update subject enrollment counts
    for (const subject of subjects) {
      const enrolledStudents = await this.studentModel.find({
        enrolledSubjects: subject._id,
      }).select('_id');
      
      await this.subjectModel.findByIdAndUpdate(subject._id, {
        enrolledStudents: enrolledStudents.map(s => s._id),
      });
    }
    
    console.log('Updated subject enrollment counts');
  }
}
