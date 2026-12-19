import mongoose, { Schema } from 'mongoose';

import { IArea } from './area.interface';

const areaSchema = new Schema<IArea>(
  {
    name: {
      type: String,
      required: [true, 'Area name is required'],
      unique: true,
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Area = mongoose.model<IArea>('Area', areaSchema);