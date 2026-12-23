import mongoose from 'mongoose';
import { ApiError } from '../../utils/ApiError';
import type { AuthUser, UserRole } from '../../types';
import { User } from './user.model';
import type {
  SyncUserPayload,
  UpdateMyProfilePayload,
  UpdateUserRolePayload,
  UpdateUserStatusPayload,
} from './user.interface';

const idFilter = (id: string) =>
  ({ _id: { $in: [id, new mongoose.Types.ObjectId(id)] } }) as any;

const getAllUsers = async (query: { role?: string; isActive?: string }) => {
  const filter: Record<string, unknown> = {};

  if (query.role) filter.role = query.role;
  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  const profiles = await User.find(filter).sort({ createdAt: -1 }).lean();
  const profileEmails = new Set(profiles.map((p) => p.email));

  const authFilter: Record<string, unknown> = {};
  if (query.role) authFilter.role = query.role;

  const authUsers = await mongoose.connection.db
    ?.collection('user')
    .find(authFilter)
    .sort({ createdAt: -1 })
    .toArray();

  const missing = (authUsers ?? [])
    .filter((u) => !profileEmails.has(String(u.email).toLowerCase()))
    .map((u) => ({
      _id: u._id,
      authUserId: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone ?? '',
      isActive: u.isActive !== false,
      createdAt: u.createdAt,
    }));

  return [...profiles, ...missing];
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
    { returnDocument: 'after', upsert: true, runValidators: true },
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
    { returnDocument: 'after', runValidators: true },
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
    { returnDocument: 'after', runValidators: true },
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
    { returnDocument: 'after', runValidators: true },
  );
  if (user) return user;

  const authUser = await mongoose.connection.db
    ?.collection('user')
    .findOneAndUpdate(
      idFilter(id),
      { $set: { isActive: payload.isActive } },
      { returnDocument: 'after' },
    );
  if (!authUser) throw ApiError.notFound('User not found.');
  return authUser;
};

const getByAuthUserId = async (authUserId: string) => {
  return User.findOne({ authUserId });
};

const updateUser = async (id: string, payload: { name?: string; phone?: string }) => {
  const user = await User.findByIdAndUpdate(
    id,
    { $set: payload },
    { returnDocument: 'after', runValidators: true },
  );
  if (user) return user;

  const authUser = await mongoose.connection.db
    ?.collection('user')
    .findOneAndUpdate(idFilter(id), { $set: payload }, { returnDocument: 'after' });
  if (!authUser) throw ApiError.notFound('User not found.');
  return authUser;
};

const deleteUser = async (id: string) => {
  const user = await User.findById(id);
  const authUser = await mongoose.connection.db
    ?.collection('user')
    .findOne(idFilter(id));

  if (!user && !authUser) throw ApiError.notFound('User not found.');

  const requestCount = await mongoose.connection.db
    ?.collection('requests')
    .countDocuments({ assignedOperatorId: new mongoose.Types.ObjectId(id) });

  if (requestCount && requestCount > 0) {
    if (user) {
      user.isActive = false;
      await user.save();
    }
    await mongoose.connection.db
      ?.collection('user')
      .updateOne(idFilter(id), { $set: { isActive: false } });
    return { message: 'Operator has collection records, so the account was deactivated instead of deleted.' };
  }

  if (user) await User.findByIdAndDelete(id);
  await mongoose.connection.db?.collection('user').deleteOne(idFilter(id));

  return { message: 'Operator deleted successfully.' };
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
  updateUser,
  deleteUser,
};