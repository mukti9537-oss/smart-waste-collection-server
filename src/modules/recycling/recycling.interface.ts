import type { RecyclingProcessingStatus } from './recycling.model';

export interface CreateRecyclingRecordPayload {
  requestId: string;
  categoryId: string;
  actualCollected: number;
  recyclable: number;
  nonRecyclable: number;
  recyclingCenter?: string;
  processingStatus?: RecyclingProcessingStatus;
  notes?: string;
}

export interface UpdateRecyclingRecordPayload {
  actualCollected?: number;
  recyclable?: number;
  nonRecyclable?: number;
  recyclingCenter?: string;
  processingStatus?: RecyclingProcessingStatus;
  notes?: string;
}
