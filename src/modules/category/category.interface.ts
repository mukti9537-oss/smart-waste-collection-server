export interface ICategory {
  name: string;
  description?: string;
  image?: string;
  examples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  image?: string;
  examples?: string[];
  pricePerKg: number;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  image?: string;
  examples?: string[];
  pricePerKg?: number;
  isActive?: boolean;
}
