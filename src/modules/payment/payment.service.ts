import { ApiError } from '../../utils/ApiError';
import type { AuthUser } from '../../types';
import { User } from '../user/user.model';
import { Request } from '../request/request.model';
import { Payment } from './payment.model';
import type { CreatePaymentPayload, UpdatePaymentStatusPayload } from './payment.interface';

const getDbUserByAuthId = async (authUser: AuthUser) => {
  const user = await User.findOne({ authUserId: authUser.id });
  if (!user) throw ApiError.notFound('User profile not found. Please sync your account first.');
  return user;
};

const createPayment = async (authUser: AuthUser, payload: CreatePaymentPayload) => {
  const customer = await getDbUserByAuthId(authUser);
  const request = await Request.findById(payload.requestId);
  if (!request) throw ApiError.notFound('Request not found.');

  if (String(request.customerId) !== String(customer._id)) {
    throw ApiError.forbidden('You can only pay for your own requests.');
  }

  if (request.paymentStatus === 'PAID') {
    throw ApiError.conflict('This request is already paid.');
  }

  const transactionId =
    payload.transactionId?.trim() ||
    `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

  const amount = typeof payload.amount === 'number' ? payload.amount : request.finalFee ?? request.estimatedFee;
  if (amount < 0) throw ApiError.badRequest('Amount cannot be negative.');

  const payment = await Payment.create({
    requestId: request._id,
    customerId: customer._id,
    transactionId,
    amount,
    currency: (payload.currency || 'USD').toUpperCase(),
    paymentMethod: payload.paymentMethod,
    status: 'PENDING',
  });

  request.paymentStatus = 'PENDING';
  await request.save();

  return payment;
};

const getMyPayments = async (authUser: AuthUser) => {
  const customer = await getDbUserByAuthId(authUser);
  return Payment.find({ customerId: customer._id })
    .populate('requestId', 'requestNumber status estimatedFee finalFee')
    .sort({ createdAt: -1 });
};

const getAllPayments = async (query: { status?: string }) => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;

  return Payment.find(filter)
    .populate('customerId', 'name email phone')
    .populate('requestId', 'requestNumber status estimatedFee finalFee')
    .sort({ createdAt: -1 });
};

const getSinglePayment = async (id: string, authUser: AuthUser) => {
  const payment = await Payment.findById(id)
    .populate('customerId', 'name email phone authUserId')
    .populate('requestId', 'requestNumber status estimatedFee finalFee');

  if (!payment) throw ApiError.notFound('Payment not found.');

  if (authUser.role !== 'ADMIN') {
    const customer = payment.customerId as unknown as { authUserId?: string } | null;
    if (customer?.authUserId !== authUser.id) {
      throw ApiError.forbidden('You do not have permission to view this payment.');
    }
  }

  return payment;
};

const updatePaymentStatus = async (id: string, payload: UpdatePaymentStatusPayload) => {
  const payment = await Payment.findById(id);
  if (!payment) throw ApiError.notFound('Payment not found.');

  payment.status = payload.status;
  await payment.save();

  const request = await Request.findById(payment.requestId);
  if (request) {
    const statusMap: Record<string, 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'> = {
      PENDING: 'PENDING',
      INITIATED: 'PENDING',
      PAID: 'PAID',
      FAILED: 'FAILED',
      CANCELLED: 'FAILED',
      REFUNDED: 'REFUNDED',
    };
    request.paymentStatus = statusMap[payload.status] ?? request.paymentStatus;
    await request.save();
  }

  return payment;
};

export const PaymentService = {
  createPayment,
  getMyPayments,
  getAllPayments,
  getSinglePayment,
  updatePaymentStatus,
};
