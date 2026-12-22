import type { NotificationType } from './notification.model';

export interface CreateNotificationPayload {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
}
