import { ApiError } from '../../utils/ApiError';
import { Request } from '../request/request.model';
import { Category } from '../category/category.model';
import { RecyclingRecord } from './recycling.model';
import type { CreateRecyclingRecordPayload, UpdateRecyclingRecordPayload } from './recycling.interface';

const validateAmounts = (actualCollected: number, recyclable: number, nonRecyclable: number) => {
  if (actualCollected < 0 || recyclable < 0 || nonRecyclable < 0) {
    throw ApiError.badRequest('Weights cannot be negative.');
  }
  if (recyclable + nonRecyclable > actualCollected) {
    throw ApiError.badRequest('recyclable + nonRecyclable cannot exceed actualCollected.');
  }
};

const createRecord = async (payload: CreateRecyclingRecordPayload) => {
  const request = await Request.findById(payload.requestId);
  if (!request) throw ApiError.notFound('Request not found.');

  if (!['COLLECTED', 'COMPLETED'].includes(request.status)) {
    throw ApiError.badRequest('Recycling record can only be created for collected or completed requests.');
  }

  const category = await Category.findById(payload.categoryId);
  if (!category) throw ApiError.notFound('Category not found.');

  const existing = await RecyclingRecord.findOne({ requestId: payload.requestId });
  if (existing) throw ApiError.conflict('A recycling record already exists for this request.');

  validateAmounts(payload.actualCollected, payload.recyclable, payload.nonRecyclable);

  return RecyclingRecord.create(payload);
};

const getAllRecords = async (query: { processingStatus?: string; categoryId?: string }) => {
  const filter: Record<string, unknown> = {};
  if (query.processingStatus) filter.processingStatus = query.processingStatus;
  if (query.categoryId) filter.categoryId = query.categoryId;

  return RecyclingRecord.find(filter)
    .populate('requestId', 'requestNumber status customerId areaId')
    .populate('categoryId', 'name pricePerKg')
    .sort({ createdAt: -1 });
};

const getSingleRecord = async (id: string) => {
  const record = await RecyclingRecord.findById(id)
    .populate('requestId', 'requestNumber status customerId areaId')
    .populate('categoryId', 'name pricePerKg');
  if (!record) throw ApiError.notFound('Recycling record not found.');
  return record;
};

const getByRequestId = async (requestId: string) => {
  const record = await RecyclingRecord.findOne({ requestId })
    .populate('requestId', 'requestNumber status customerId areaId')
    .populate('categoryId', 'name pricePerKg');
  if (!record) throw ApiError.notFound('Recycling record not found for this request.');
  return record;
};

const updateRecord = async (id: string, payload: UpdateRecyclingRecordPayload) => {
  const record = await RecyclingRecord.findById(id);
  if (!record) throw ApiError.notFound('Recycling record not found.');

  const actualCollected = payload.actualCollected ?? record.actualCollected;
  const recyclable = payload.recyclable ?? record.recyclable;
  const nonRecyclable = payload.nonRecyclable ?? record.nonRecyclable;
  validateAmounts(actualCollected, recyclable, nonRecyclable);

  Object.assign(record, payload);
  await record.save();
  return record;
};

const getSummary = async () => {
  const [summary] = await RecyclingRecord.aggregate([
    {
      $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        totalCollected: { $sum: '$actualCollected' },
        totalRecyclable: { $sum: '$recyclable' },
        totalNonRecyclable: { $sum: '$nonRecyclable' },
      },
    },
  ]);

  return (
    summary ?? {
      totalRecords: 0,
      totalCollected: 0,
      totalRecyclable: 0,
      totalNonRecyclable: 0,
    }
  );
};

export const RecyclingService = {
  createRecord,
  getAllRecords,
  getSingleRecord,
  getByRequestId,
  updateRecord,
  getSummary,
};
