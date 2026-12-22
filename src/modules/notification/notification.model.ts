import { Schema, model, type Document, type Model, Types } from 'mongoose';

export const NOTIFICATION_TYPES = [
  'REQUEST_UPDATE',
  'ASSIGNMENT',
  'PAYMENT',
  'RECYCLING',
  'SYSTEM',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface INotification extends Document {
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required.'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'title is required.'],
      trim: true,
      maxlength: [150, 'title must be at most 150 characters.'],
    },
    message: {
      type: String,
      required: [true, 'message is required.'],
      trim: true,
      maxlength: [1000, 'message must be at most 1000 characters.'],
    },
    type: {
      type: String,
      enum: {
        values: NOTIFICATION_TYPES,
        message: 'Invalid notification type.',
      },
      default: 'SYSTEM',
      required: true,
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification: Model<INotification> = model<INotification>(
  'Notification',
  notificationSchema,
);
