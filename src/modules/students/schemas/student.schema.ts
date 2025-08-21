import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { StudentGrade, StudentStatus } from '../../../types/common.types';

export type StudentDocument = Student & Document;

@Schema({ 
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: (doc, ret) => {
      delete (ret as any).__v;
      (ret as any).id = ret._id;
      delete (ret as any)._id;
      return ret;
    }
  },
  toObject: { virtuals: true }
})
export class Student {
  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, enum: StudentGrade })
  grade: StudentGrade;

  @Prop({ required: true })
  phoneNumber: string;

  @Prop({ required: true })
  dateOfBirth: Date;

  @Prop({ required: true })
  address: string;

  @Prop({ enum: StudentStatus, default: StudentStatus.ACTIVE })
  status: StudentStatus;

  // Parent Information
  @Prop({ required: true })
  parentName: string;

  @Prop({ required: true })
  parentPhone: string;

  @Prop()
  parentEmail: string;

  @Prop()
  parentAddress: string;

  // Academic Information
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Subject' }] })
  enrolledSubjects: Types.ObjectId[];

  @Prop({ type: Date, default: Date.now })
  enrollmentDate: Date;

  @Prop({ type: Date })
  graduationDate: Date;

  // Additional Information
  @Prop()
  notes: string;

  @Prop({ type: Object })
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };

  @Prop({ default: 0 })
  totalFeePaid: number;

  @Prop({ default: 0 })
  outstandingFees: number;
}

export const StudentSchema = SchemaFactory.createForClass(Student);

// Indexes for better performance
StudentSchema.index({ email: 1 });
StudentSchema.index({ grade: 1 });
StudentSchema.index({ status: 1 });
StudentSchema.index({ fullName: 'text', email: 'text' });

// Virtual for age calculation
StudentSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
});
