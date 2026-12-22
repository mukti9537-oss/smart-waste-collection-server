import { Schema, model, type Document, type Model } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../types';

export interface IUser extends Document {
  /** Better Auth user ID (external identity). Source of credentials/sessions is Better Auth. */
  authUserId: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    authUserId: {
      type: String,
      required: [true, 'authUserId is required.'],
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name must be at most 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [255, 'Email must be at most 255 characters.'],
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: 'Role must be one of: CUSTOMER, OPERATOR, ADMIN.',
      },
      default: 'CUSTOMER',
      required: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number must be at most 30 characters.'],
    },
    image: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.index({ role: 1, isActive: 1, createdAt: -1 });

export const User: Model<IUser> = model<IUser>('User', userSchema);
