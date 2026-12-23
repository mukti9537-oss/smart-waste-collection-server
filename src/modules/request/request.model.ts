import { Schema, model, type Document, type Model, Types } from 'mongoose';

export const REQUEST_STATUSES = [
  'PENDING',
  'ASSIGNED',
  'SCHEDULED',
  'IN_PROGRESS',
  'COLLECTED',
  'AWAITING_PAYMENT',
  'PAID',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_PAYMENT_STATUSES = [
  'UNPAID',
  'PENDING',
  'PAID',
  'FAILED',
  'REFUNDED',
] as const;

export type RequestPaymentStatus = (typeof REQUEST_PAYMENT_STATUSES)[number];

export interface IRequestItem {
  categoryId: Types.ObjectId;
  categoryName: string;
  estimatedWeight: number;
  unitPrice: number;
  actualWeight?: number;
  description?: string;
  image?: string;
}

export interface IRequest extends Document {
  requestNumber: string;
  customerId: Types.ObjectId;
  items: IRequestItem[];
  pickupAddress: string;
  areaId: Types.ObjectId;
  preferredDate: Date;
  timeSlot: string;
  instructions?: string;
  status: RequestStatus;
  paymentStatus: RequestPaymentStatus;
  assignedOperatorId?: Types.ObjectId;
  scheduledDate?: Date;
  scheduledTimeSlot?: string;
  proofImage?: string;
  collectionNotes?: string;
  collectionDate?: Date;
  estimatedFee: number;
  finalFee?: number;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const requestItemSchema = new Schema<IRequestItem>(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Item categoryId is required.'],
    },
    categoryName: {
      type: String,
      required: [true, 'Item categoryName is required.'],
      trim: true,
      maxlength: [100, 'categoryName must be at most 100 characters.'],
    },
    estimatedWeight: {
      type: Number,
      required: [true, 'Estimated weight is required.'],
      min: [0, 'Estimated weight cannot be negative.'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required.'],
      min: [0, 'Unit price cannot be negative.'],
    },
    actualWeight: {
      type: Number,
      min: [0, 'Actual weight cannot be negative.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Item description must be at most 500 characters.'],
    },
    image: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const requestSchema = new Schema<IRequest>(
  {
    requestNumber: {
      type: String,
      required: [true, 'requestNumber is required.'],
      unique: true,
      trim: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'customerId is required.'],
      index: true,
    },
    items: {
      type: [requestItemSchema],
      required: [true, 'At least one request item is required.'],
      validate: {
        validator: (items: IRequestItem[]) => Array.isArray(items) && items.length > 0,
        message: 'At least one request item is required.',
      },
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required.'],
      trim: true,
      maxlength: [500, 'Pickup address must be at most 500 characters.'],
    },
    areaId: {
      type: Schema.Types.ObjectId,
      ref: 'Area',
      required: [true, 'areaId is required.'],
      index: true,
    },
    preferredDate: {
      type: Date,
      required: [true, 'preferredDate is required.'],
    },
    timeSlot: {
      type: String,
      required: [true, 'timeSlot is required.'],
      trim: true,
      maxlength: [50, 'timeSlot must be at most 50 characters.'],
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: [1000, 'Instructions must be at most 1000 characters.'],
    },
    status: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: 'Invalid request status.',
      },
      default: 'PENDING',
      required: true,
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: {
        values: REQUEST_PAYMENT_STATUSES,
        message: 'Invalid payment status.',
      },
      default: 'UNPAID',
      required: true,
      index: true,
    },
    assignedOperatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    scheduledDate: {
      type: Date,
    },
    scheduledTimeSlot: {
      type: String,
      trim: true,
    },
    proofImage: {
      type: String,
      trim: true,
    },
    collectionNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Collection notes must be at most 1000 characters.'],
    },
    collectionDate: {
      type: Date,
    },
    estimatedFee: {
      type: Number,
      required: [true, 'estimatedFee is required.'],
      min: [0, 'estimatedFee cannot be negative.'],
      default: 0,
    },
    finalFee: {
      type: Number,
      min: [0, 'finalFee cannot be negative.'],
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'rejectionReason must be at most 500 characters.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

requestSchema.index({ customerId: 1, createdAt: -1 });
requestSchema.index({ assignedOperatorId: 1, status: 1, scheduledDate: 1 });
requestSchema.index({ areaId: 1, status: 1, preferredDate: 1 });
requestSchema.index({ status: 1, createdAt: -1 });

export const Request: Model<IRequest> = model<IRequest>('Request', requestSchema);