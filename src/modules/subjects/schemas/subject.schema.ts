import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { StudentGrade } from '../../../types/common.types';

export type SubjectDocument = Subject & Document;

@Schema({ 
  timestamps: true,
  toJSON: { 
    transform: (doc, ret) => {
      delete (ret as any).__v;
      (ret as any).id = ret._id;
      delete (ret as any)._id;
      return ret;
    }
  }
})
export class Subject {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop()
  description: string;

  @Prop({ type: [Number], enum: StudentGrade, required: true })
  availableForGrades: StudentGrade[];

  @Prop({ required: true })
  feePerMonth: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  teacher: Types.ObjectId;

  @Prop({ type: Object })
  schedule: {
    dayOfWeek: number; // 0-6 (Sunday to Saturday)
    startTime: string; // HH:mm format
    endTime: string;   // HH:mm format
  }[];

  @Prop({ default: 20 })
  maxStudents: number;

  @Prop({ type: [Types.ObjectId], ref: 'Student', default: [] })
  enrolledStudents: Types.ObjectId[];
}

export const SubjectSchema = SchemaFactory.createForClass(Subject);

// Indexes
SubjectSchema.index({ code: 1 });
SubjectSchema.index({ availableForGrades: 1 });
SubjectSchema.index({ isActive: 1 });
