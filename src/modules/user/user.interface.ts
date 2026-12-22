import type { UserRole } from '../../types';

export interface SyncUserPayload {
  name: string;
  email?: string;
  phone?: string;
  image?: string;
}

export interface UpdateMyProfilePayload {
  name?: string;
  phone?: string;
  image?: string;
}

export interface UpdateUserRolePayload {
  role: UserRole;
}

export interface UpdateUserStatusPayload {
  isActive: boolean;
}
