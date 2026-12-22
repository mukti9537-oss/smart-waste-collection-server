import type { PaymentStatus } from './payment.model';

export interface CreatePaymentPayload {
  requestId: string;
  amount: number;
  currency?: string;
  paymentMethod: string;
  transactionId?: string;
}

export interface UpdatePaymentStatusPayload {
  status: PaymentStatus;
}
