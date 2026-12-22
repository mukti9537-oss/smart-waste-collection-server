import { Schema, model, type Document, type Model } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  description?: string;
  image?: string;
  examples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required.'],
      trim: true,
      unique: true,
      maxlength: [100, 'Category name must be at most 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must be at most 1000 characters.'],
    },
    image: {
      type: String,
      trim: true,
    },
    examples: {
      type: [String],
      default: [],
      validate: {
        validator: (values: string[]) =>
          values.every((value) => typeof value === 'string' && value.trim().length > 0),
        message: 'Each example must be a non-empty string.',
      },
    },
    pricePerKg: {
      type: Number,
      required: [true, 'pricePerKg is required.'],
      min: [0, 'pricePerKg cannot be negative.'],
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

categorySchema.index({ isActive: 1, name: 1 });

export const Category: Model<ICategory> = model<ICategory>('Category', categorySchema);
