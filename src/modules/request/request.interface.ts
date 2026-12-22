import type { RequestPaymentStatus, RequestStatus } from './request.model';

export interface CreateRequestItemPayload {
  categoryId: string;
  estimatedWeight: number;
  description?: string;
  image?: string;
}

export interface CreateRequestPayload {
  items: CreateRequestItemPayload[];
  pickupAddress: string;
  areaId: string;
  preferredDate: string;
  timeSlot: string;
  instructions?: string;
}

export interface AssignRequestPayload {
  assignedOperatorId: string;
  scheduledDate?: string;
  status?: Extract<RequestStatus, 'ASSIGNED' | 'SCHEDULED'>;
}

export interface UpdateRequestStatusPayload {
  status: RequestStatus;
  rejectionReason?: string;
  finalFee?: number;
  actualWeights?: Array<{
    categoryId: string;
    actualWeight: number;
  }>;
}

export interface RequestListQuery {
  status?: string;
  paymentStatus?: string;
  customerId?: string;
  assignedOperatorId?: string;
  areaId?: string;
}
