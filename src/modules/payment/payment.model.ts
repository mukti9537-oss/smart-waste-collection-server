import { Schema, model, type Document, type Model, Types } from 'mongoose';

export const PAYMENT_STATUSES = [
  'PENDING',
  'INITIATED',
  'PAID',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface IPayment extends Document {
  requestId: Types.ObjectId;
  customerId: Types.ObjectId;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    requestId: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'requestId is required.'],
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'customerId is required.'],
      index: true,
    },
    transactionId: {
      type: String,
      required: [true, 'transactionId is required.'],
      trim: true,
      unique: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'amount is required.'],
      min: [0, 'amount cannot be negative.'],
    },
    currency: {
      type: String,
      required: [true, 'currency is required.'],
      trim: true,
      uppercase: true,
      default: 'USD',
      minlength: [3, 'currency must be a 3-letter code.'],
      maxlength: [3, 'currency must be a 3-letter code.'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'paymentMethod is required.'],
      trim: true,
      maxlength: [50, 'paymentMethod must be at most 50 characters.'],
    },
    status: {
      type: String,
      enum: {
        values: PAYMENT_STATUSES,
        message: 'Invalid payment status.',
      },
      default: 'PENDING',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

paymentSchema.index({ customerId: 1, createdAt: -1 });
paymentSchema.index({ requestId: 1, status: 1, createdAt: -1 });

export const Payment: Model<IPayment> = model<IPayment>('Payment', paymentSchema);
