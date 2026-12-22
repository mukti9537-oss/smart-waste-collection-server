export interface IArea {
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateAreaPayload {
  name: string;
  city: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateAreaPayload {
  name?: string;
  city?: string;
  description?: string;
  isActive?: boolean;
}
