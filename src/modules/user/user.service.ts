import { ApiError } from '../../utils/ApiError';
import type { AuthUser, UserRole } from '../../types';
import { User } from './user.model';
import type {
  SyncUserPayload,
  UpdateMyProfilePayload,
  UpdateUserRolePayload,
  UpdateUserStatusPayload,
} from './user.interface';

const getAllUsers = async (query: { role?: string; isActive?: string }) => {
  const filter: Record<string, unknown> = {};

  if (query.role) filter.role = query.role;
  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  return User.find(filter).sort({ createdAt: -1 });
};

const getSingleUser = async (id: string) => {
  const user = await User.findById(id);
  if (!user) {
    throw ApiError.notFound('User not found.');
  }
  return user;
};

const getMe = async (authUser: AuthUser) => {
  const user = await User.findOne({ authUserId: authUser.id });
  if (!user) {
    throw ApiError.notFound('User profile not found. Please sync your account first.');
  }
  return user;
};

const syncUser = async (authUser: AuthUser, payload: SyncUserPayload) => {
  if (!payload.name || !payload.name.trim()) {
    throw ApiError.badRequest('Name is required to sync user profile.');
  }

  const email = (payload.email ?? authUser.email ?? '').trim().toLowerCase();
  if (!email) {
    throw ApiError.badRequest('Email is required to sync user profile.');
  }

  const existingByEmail = await User.findOne({
    email,
    authUserId: { $ne: authUser.id },
  });
  if (existingByEmail) {
    throw ApiError.conflict('This email is already linked to another account.');
  }

  const update = {
    authUserId: authUser.id,
    name: payload.name.trim(),
    email,
    role: authUser.role,
    ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
    ...(payload.image !== undefined ? { image: payload.image } : {}),
  };

  const user = await User.findOneAndUpdate(
    { authUserId: authUser.id },
    { $set: update, $setOnInsert: { isActive: true } },
    { new: true, upsert: true, runValidators: true },
  );

  return user;
};

const updateMyProfile = async (authUser: AuthUser, payload: UpdateMyProfilePayload) => {
  const user = await User.findOneAndUpdate(
    { authUserId: authUser.id },
    {
      $set: {
        ...(payload.name !== undefined ? { name: payload.name } : {}),
        ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
        ...(payload.image !== undefined ? { image: payload.image } : {}),
      },
    },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw ApiError.notFound('User profile not found. Please sync your account first.');
  }

  return user;
};

const updateUserRole = async (id: string, payload: UpdateUserRolePayload) => {
  const user = await User.findByIdAndUpdate(
    id,
    { $set: { role: payload.role as UserRole } },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw ApiError.notFound('User not found.');
  }

  return user;
};

const updateUserStatus = async (id: string, payload: UpdateUserStatusPayload) => {
  if (typeof payload.isActive !== 'boolean') {
    throw ApiError.badRequest('isActive must be a boolean.');
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: { isActive: payload.isActive } },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw ApiError.notFound('User not found.');
  }

  return user;
};

const getByAuthUserId = async (authUserId: string) => {
  return User.findOne({ authUserId });
};

export const UserService = {
  getAllUsers,
  getSingleUser,
  getMe,
  syncUser,
  updateMyProfile,
  updateUserRole,
  updateUserStatus,
  getByAuthUserId,
};
