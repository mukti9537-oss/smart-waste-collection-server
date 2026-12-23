import Stripe from 'stripe';
import { ApiError } from '../../utils/ApiError';
import type { AuthUser } from '../../types';
import { Notification } from '../notification/notification.model';
import { User } from '../user/user.model';
import { Request } from '../request/request.model';
import { Payment } from './payment.model';
import type { CreatePaymentPayload, UpdatePaymentStatusPayload } from './payment.interface';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '');
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:3000';

const getDbUserByAuthId = async (authUser: AuthUser) => {
  const user = await User.findOne({ authUserId: authUser.id });
  if (!user) throw ApiError.notFound('User profile not found. Please sync your account first.');
  return user;
};

const createPaymentSession = async (authUser: AuthUser, requestId: string) => {
  const customer = await getDbUserByAuthId(authUser);
  const request = await Request.findById(requestId);
  if (!request) throw ApiError.notFound('Request not found.');

  if (String(request.customerId) !== String(customer._id)) {
    throw ApiError.forbidden('You can only pay for your own requests.');
  }
  if (request.paymentStatus === 'PAID') {
    throw ApiError.conflict('This request is already paid.');
  }
  if (request.status !== 'AWAITING_PAYMENT' || !request.finalFee) {
    throw ApiError.badRequest('Final fee is not ready yet.');
  }

  const amount = request.finalFee;
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: { name: `Waste collection ${request.requestNumber}` },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    success_url: `${CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${CLIENT_URL}/payment/cancel?request_id=${request._id}`,
    metadata: { requestId: String(request._id), customerId: String(customer._id) },
  });

  const payment = await Payment.create({
    requestId: request._id,
    customerId: customer._id,
    transactionId: session.id,
    amount,
    currency: 'USD',
    paymentMethod: 'Stripe',
    status: 'PENDING',
  });

  request.paymentStatus = 'PENDING';
  await request.save();

  return { url: session.url, payment };
};

const verifyPayment = async (authUser: AuthUser, sessionId: string) => {
  const customer = await getDbUserByAuthId(authUser);
  const payment = await Payment.findOne({ transactionId: sessionId });
  if (!payment) throw ApiError.notFound('Payment not found.');
  if (String(payment.customerId) !== String(customer._id)) {
    throw ApiError.forbidden('You can only verify your own payments.');
  }

  const request = await Request.findById(payment.requestId);
  if (payment.status === 'PAID') {
    if (request && (request.paymentStatus !== 'PAID' || request.status !== 'PAID')) {
      request.paymentStatus = 'PAID';
      request.status = 'PAID';
      await request.save();
    }
    return payment;
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status === 'paid') {
    const alreadyPaid = await Payment.findOne({
      requestId: payment.requestId,
      status: 'PAID',
      _id: { $ne: payment._id },
    });
    if (alreadyPaid) throw ApiError.conflict('This request is already paid.');

    payment.status = 'PAID';
    await payment.save();
    if (request) {
      request.paymentStatus = 'PAID';
      request.status = 'PAID';
      await request.save();
      await Notification.create({
        userId: customer._id,
        title: 'Payment successful',
        message: `Payment for request ${request.requestNumber} was successful.`,
        type: 'PAYMENT',
      });
    }
  } else if (session.status === 'expired') {
    payment.status = 'FAILED';
    await payment.save();
    if (request && request.paymentStatus !== 'PAID') {
      request.paymentStatus = 'FAILED';
      await request.save();
    }
  }

  return payment;
};

const createPayment = async (authUser: AuthUser, payload: CreatePaymentPayload) => {
  return createPaymentSession(authUser, payload.requestId);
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
  createPaymentSession,
  verifyPayment,
  getMyPayments,
  getAllPayments,
  getSinglePayment,
  updatePaymentStatus,
};