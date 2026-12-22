import { Schema, model, type Document, type Model, Types } from 'mongoose';

export const RECYCLING_PROCESSING_STATUSES = [
  'PENDING',
  'IN_PROGRESS',
  'PROCESSED',
  'DISPOSED',
] as const;

export type RecyclingProcessingStatus = (typeof RECYCLING_PROCESSING_STATUSES)[number];

export interface IRecyclingRecord extends Document {
  requestId: Types.ObjectId;
  categoryId: Types.ObjectId;
  actualCollected: number;
  recyclable: number;
  nonRecyclable: number;
  recyclingCenter?: string;
  processingStatus: RecyclingProcessingStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const recyclingRecordSchema = new Schema<IRecyclingRecord>(
  {
    requestId: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'requestId is required.'],
      unique: true, // one recycling record per request
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'categoryId is required.'],
      index: true,
    },
    actualCollected: {
      type: Number,
      required: [true, 'actualCollected is required.'],
      min: [0, 'actualCollected cannot be negative.'],
    },
    recyclable: {
      type: Number,
      required: [true, 'recyclable is required.'],
      min: [0, 'recyclable cannot be negative.'],
    },
    nonRecyclable: {
      type: Number,
      required: [true, 'nonRecyclable is required.'],
      min: [0, 'nonRecyclable cannot be negative.'],
    },
    recyclingCenter: {
      type: String,
      trim: true,
      maxlength: [200, 'recyclingCenter must be at most 200 characters.'],
    },
    processingStatus: {
      type: String,
      enum: {
        values: RECYCLING_PROCESSING_STATUSES,
        message: 'Invalid processing status.',
      },
      default: 'PENDING',
      required: true,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'notes must be at most 1000 characters.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

recyclingRecordSchema.index({ processingStatus: 1, createdAt: -1 });
recyclingRecordSchema.index({ categoryId: 1, createdAt: -1 });

export const RecyclingRecord: Model<IRecyclingRecord> = model<IRecyclingRecord>(
  'RecyclingRecord',
  recyclingRecordSchema,
);
