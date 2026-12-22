import mongoose, { Schema } from 'mongoose';
import { IArea } from './area.interface';

const areaSchema = new Schema<IArea>(
  {
    name: {
      type: String,
      required: [true, 'Area name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Area name must be at most 100 characters.'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [100, 'City must be at most 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must be at most 1000 characters.'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

areaSchema.index({ isActive: 1, city: 1, name: 1 });

export const Area = mongoose.model<IArea>('Area', areaSchema);
