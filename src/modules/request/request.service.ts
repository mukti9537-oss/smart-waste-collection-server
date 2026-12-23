import mongoose from 'mongoose';
import { ApiError } from '../../utils/ApiError';
import type { AuthUser } from '../../types';
import { Area } from '../area/area.model';
import { Category } from '../category/category.model';
import { Notification } from '../notification/notification.model';
import { User } from '../user/user.model';
import { Request } from './request.model';
import type {
  AssignRequestPayload,
  CreateRequestPayload,
  RequestListQuery,
  UpdateRequestStatusPayload,
} from './request.interface';

const generateRequestNumber = (): string => {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `WR-${y}${m}${d}-${rand}`;
};

const getDbUserByAuthId = async (authUser: AuthUser) => {
  const user = await User.findOne({ authUserId: authUser.id });
  if (!user) {
    throw ApiError.notFound('User profile not found. Please sync your account first.');
  }
  if (!user.isActive) {
    throw ApiError.forbidden('Your account is inactive.');
  }
  return user;
};

const notify = async (
  userId: mongoose.Types.ObjectId | string,
  title: string,
  message: string,
  type: 'REQUEST_UPDATE' | 'ASSIGNMENT' | 'PAYMENT' | 'RECYCLING' | 'SYSTEM' = 'REQUEST_UPDATE',
) => {
  await Notification.create({ userId, title, message, type });
};

const createRequest = async (authUser: AuthUser, payload: CreateRequestPayload) => {
  const customer = await getDbUserByAuthId(authUser);

  if (!payload.items || !Array.isArray(payload.items) || payload.items.length === 0) {
    throw ApiError.badRequest('At least one waste item is required.');
  }

  const area = await Area.findById(payload.areaId);
  if (!area || !area.isActive) {
    throw ApiError.badRequest('Selected area is invalid or inactive.');
  }

  const categoryIds = payload.items.map((item) => item.categoryId);
  const categories = await Category.find({ _id: { $in: categoryIds }, isActive: true });
  const categoryMap = new Map(categories.map((c) => [String(c._id), c]));

  const items = payload.items.map((item) => {
    const category = categoryMap.get(String(item.categoryId));
    if (!category) {
      throw ApiError.badRequest(`Invalid or inactive category: ${item.categoryId}`);
    }
    if (typeof item.estimatedWeight !== 'number' || item.estimatedWeight <= 0) {
      throw ApiError.badRequest('Estimated weight must be greater than 0.');
    }

    return {
      categoryId: category._id,
      categoryName: category.name,
      estimatedWeight: item.estimatedWeight,
      unitPrice: category.pricePerKg,
      description: item.description,
      image: item.image,
    };
  });

  const estimatedFee = items.reduce((sum, item) => sum + item.estimatedWeight * item.unitPrice, 0);
  const preferredDate = new Date(payload.preferredDate);
  if (Number.isNaN(preferredDate.getTime())) {
    throw ApiError.badRequest('Invalid preferredDate.');
  }

  let requestNumber = generateRequestNumber();
  const existing = await Request.findOne({ requestNumber });
  if (existing) requestNumber = generateRequestNumber();

  const request = await Request.create({
    requestNumber,
    customerId: customer._id,
    items,
    pickupAddress: payload.pickupAddress,
    areaId: area._id,
    preferredDate,
    timeSlot: payload.timeSlot,
    instructions: payload.instructions,
    estimatedFee,
    status: 'PENDING',
    paymentStatus: 'UNPAID',
  });

  await notify(
    customer._id,
    'Request submitted',
    `Your collection request ${request.requestNumber} has been submitted successfully.`,
  );

  return request;
};

const getAllRequests = async (query: RequestListQuery) => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
  if (query.customerId && mongoose.isValidObjectId(query.customerId)) filter.customerId = query.customerId;
  if (query.assignedOperatorId && mongoose.isValidObjectId(query.assignedOperatorId)) {
    filter.assignedOperatorId = query.assignedOperatorId;
  }
  if (query.areaId && mongoose.isValidObjectId(query.areaId)) filter.areaId = query.areaId;

  return Request.find(filter)
    .populate('customerId', 'name email phone role')
    .populate('assignedOperatorId', 'name email phone role')
    .populate('areaId', 'name city isActive')
    .sort({ createdAt: -1 });
};

const getMyRequests = async (authUser: AuthUser) => {
  const customer = await getDbUserByAuthId(authUser);

  return Request.find({ customerId: customer._id })
    .populate('assignedOperatorId', 'name email phone role')
    .populate('areaId', 'name city isActive')
    .sort({ createdAt: -1 });
};

const getAssignedRequests = async (authUser: AuthUser) => {
  const operator = await getDbUserByAuthId(authUser);

  return Request.find({ assignedOperatorId: operator._id })
    .populate('customerId', 'name email phone')
    .populate('areaId', 'name city isActive')
    .sort({ scheduledDate: 1, createdAt: -1 });
};

const getSingleRequest = async (id: string, authUser: AuthUser) => {
  const request = await Request.findById(id)
    .populate('customerId', 'name email phone role authUserId')
    .populate('assignedOperatorId', 'name email phone role authUserId')
    .populate('areaId', 'name city isActive');

  if (!request) {
    throw ApiError.notFound('Request not found.');
  }

  const isPrivileged = authUser.role === 'ADMIN' || authUser.role === 'OPERATOR';
  const customer = request.customerId as unknown as { authUserId?: string } | null;
  const operator = request.assignedOperatorId as unknown as { authUserId?: string } | null;
  const isOwner = customer?.authUserId === authUser.id;
  const isAssigned = operator?.authUserId === authUser.id;

  if (!isPrivileged && !isOwner && !isAssigned) {
    throw ApiError.forbidden('You do not have permission to view this request.');
  }

  return request;
};

const assignRequest = async (id: string, payload: AssignRequestPayload) => {
  const request = await Request.findById(id);
  if (!request) throw ApiError.notFound('Request not found.');

  if (['COMPLETED', 'CANCELLED', 'REJECTED'].includes(request.status)) {
    throw ApiError.badRequest(`Cannot assign a ${request.status.toLowerCase()} request.`);
  }

  const operator = await User.findById(payload.assignedOperatorId);
  if (!operator || operator.role !== 'OPERATOR' || !operator.isActive) {
    throw ApiError.badRequest('Assigned user must be an active operator.');
  }

  const scheduledDate = payload.scheduledDate ? new Date(payload.scheduledDate) : request.scheduledDate;
  if (payload.scheduledDate && Number.isNaN((scheduledDate as Date).getTime())) {
    throw ApiError.badRequest('Invalid scheduledDate.');
  }

  request.assignedOperatorId = operator._id as mongoose.Types.ObjectId;
  if (scheduledDate) request.scheduledDate = scheduledDate;
  request.status = payload.status ?? (scheduledDate ? 'SCHEDULED' : 'ASSIGNED');

  await request.save();

  await notify(
    request.customerId,
    'Request approved',
    `Your request ${request.requestNumber} has been approved and assigned to an operator.`,
  );
  await notify(
    operator._id,
    'New assignment',
    `You have been assigned to collection request ${request.requestNumber}.`,
    'ASSIGNMENT',
  );

  return request;
};

const updateRequestStatus = async (id: string, authUser: AuthUser, payload: any) => {
  const request = await Request.findById(id);
  if (!request) throw ApiError.notFound('Request not found.');

  if (authUser.role === 'OPERATOR') {
    const operator = await getDbUserByAuthId(authUser);
    if (!request.assignedOperatorId || String(request.assignedOperatorId) !== String(operator._id)) {
      throw ApiError.forbidden('You can only update requests assigned to you.');
    }
  }

  const allowed: Record<string, string[]> = {
    PENDING: ['ASSIGNED', 'SCHEDULED', 'REJECTED', 'CANCELLED'],
    ASSIGNED: ['SCHEDULED', 'IN_PROGRESS', 'COLLECTED', 'CANCELLED', 'REJECTED'],
    SCHEDULED: ['IN_PROGRESS', 'COLLECTED', 'CANCELLED', 'REJECTED'],
    IN_PROGRESS: ['COLLECTED', 'CANCELLED'],
    COLLECTED: ['AWAITING_PAYMENT', 'COMPLETED'],
    AWAITING_PAYMENT: ['PAID', 'COMPLETED'],
    PAID: ['COMPLETED'],
    COMPLETED: [],
    CANCELLED: [],
    REJECTED: [],
  };

  const current = request.status;
  const next = payload.status;
  if (!allowed[current]?.includes(next)) {
    throw ApiError.badRequest(`Cannot change request status from ${current} to ${next}.`);
  }

  if (next === 'REJECTED' && !payload.rejectionReason?.trim()) {
    throw ApiError.badRequest('rejectionReason is required when rejecting a request.');
  }

  if (next === 'SCHEDULED') {
    if (payload.scheduledDate) request.scheduledDate = new Date(payload.scheduledDate);
    if (payload.scheduledTimeSlot) (request as any).scheduledTimeSlot = payload.scheduledTimeSlot;
  }

  if (next === 'COLLECTED') {
    const weights: number[] = payload.actualWeights ?? [];
    if (weights.length !== request.items.length) {
      throw ApiError.badRequest('Actual weight is required for every category.');
    }
    request.items = request.items.map((item, i) => {
      const actualWeight = Number(weights[i]);
      if (!actualWeight || actualWeight <= 0) {
        throw ApiError.badRequest('Actual weight must be greater than 0.');
      }
      return { ...item, actualWeight };
    }) as typeof request.items;

    request.finalFee = request.items.reduce(
      (sum, item) => sum + (item.actualWeight ?? 0) * item.unitPrice,
      0,
    );
    if (payload.proofImage) (request as any).proofImage = payload.proofImage;
    if (payload.collectionNotes) (request as any).collectionNotes = payload.collectionNotes;
    if (payload.collectionDate) (request as any).collectionDate = new Date(payload.collectionDate);
  }

  request.status = next === 'COLLECTED' ? 'AWAITING_PAYMENT' : next;
  if (next === 'REJECTED') request.rejectionReason = payload.rejectionReason?.trim();
  if (next === 'CANCELLED' && payload.rejectionReason) request.rejectionReason = payload.rejectionReason.trim();

  await request.save();

  const messages: Record<string, [string, string]> = {
    SCHEDULED: ['Pickup scheduled', `Your pickup for request ${request.requestNumber} has been scheduled.`],
    COLLECTED: ['Waste collected', `Your waste for request ${request.requestNumber} has been collected. Final fee: Tk ${request.finalFee}.`],
    REJECTED: ['Request rejected', `Your request ${request.requestNumber} was rejected. Reason: ${request.rejectionReason}`],
    COMPLETED: ['Request completed', `Your request ${request.requestNumber} has been completed.`],
  };
  const note = messages[next];
  if (note) await notify(request.customerId, note[0], note[1]);

  return request;
};

const cancelMyRequest = async (id: string, authUser: AuthUser, reason?: string) => {
  const customer = await getDbUserByAuthId(authUser);
  const request = await Request.findById(id);
  if (!request) throw ApiError.notFound('Request not found.');

  if (String(request.customerId) !== String(customer._id)) {
    throw ApiError.forbidden('You can only cancel your own requests.');
  }

  if (!['PENDING', 'ASSIGNED', 'SCHEDULED'].includes(request.status)) {
    throw ApiError.badRequest(`Cannot cancel a ${request.status.toLowerCase()} request.`);
  }

  request.status = 'CANCELLED';
  if (reason?.trim()) request.rejectionReason = reason.trim();
  await request.save();
  return request;
};

export const RequestService = {
  createRequest,
  getAllRequests,
  getMyRequests,
  getAssignedRequests,
  getSingleRequest,
  assignRequest,
  updateRequestStatus,
  cancelMyRequest,
};