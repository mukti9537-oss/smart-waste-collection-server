import { ApiError } from '../../utils/ApiError';
import { Category } from './category.model';
import type { CreateCategoryPayload, UpdateCategoryPayload } from './category.interface';

const getAllCategories = async (query: { isActive?: string }) => {
  const filter: Record<string, unknown> = {};

  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  return Category.find(filter).sort({ name: 1 });
};

const getSingleCategory = async (id: string) => {
  const category = await Category.findById(id);
  if (!category) {
    throw ApiError.notFound('Category not found.');
  }
  return category;
};

const createCategory = async (payload: CreateCategoryPayload) => {
  const existing = await Category.findOne({
    name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
  });

  if (existing) {
    throw ApiError.conflict('A category with this name already exists.');
  }

  return Category.create(payload);
};

const updateCategory = async (id: string, payload: UpdateCategoryPayload) => {
  if (payload.name) {
    const existing = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
    });

    if (existing) {
      throw ApiError.conflict('A category with this name already exists.');
    }
  }

  const category = await Category.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    throw ApiError.notFound('Category not found.');
  }

  return category;
};

const deleteCategory = async (id: string) => {
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    throw ApiError.notFound('Category not found.');
  }
  return category;
};

export const CategoryService = {
  getAllCategories,
  getSingleCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
