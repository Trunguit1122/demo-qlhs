import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRole } from '../../../types/common.types';

export type UserDocument = User & Document;

@Schema({ 
  timestamps: true,
  toJSON: { 
    transform: (doc, ret) => {
      delete (ret as any).password;
      delete (ret as any).__v;
      (ret as any).id = ret._id;
      delete (ret as any)._id;
      return ret;
    }
  }
})
export class User {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  fullName: string;

  @Prop({ enum: UserRole, default: UserRole.TEACHER })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastLoginAt: Date;

  @Prop()
  phoneNumber: string;

  @Prop()
  address: string;

  @Prop({ type: [String], default: [] })
  refreshTokens: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes
UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
