import { ApiError } from '../../utils/ApiError';
import { Area } from './area.model';
import type { CreateAreaPayload, UpdateAreaPayload } from './area.interface';

const getAllAreas = async (query: { isActive?: string; city?: string }) => {
  const filter: Record<string, unknown> = {};

  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;
  if (query.city) filter.city = { $regex: `^${query.city.trim()}$`, $options: 'i' };

  return Area.find(filter).sort({ city: 1, name: 1 });
};

const getSingleArea = async (id: string) => {
  const area = await Area.findById(id);
  if (!area) {
    throw ApiError.notFound('Area not found.');
  }
  return area;
};

const createArea = async (payload: CreateAreaPayload) => {
  const existingArea = await Area.findOne({
    name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
  });

  if (existingArea) {
    throw ApiError.conflict('An area with this name already exists.');
  }

  return Area.create(payload);
};

const updateArea = async (id: string, payload: UpdateAreaPayload) => {
  if (payload.name) {
    const existingArea = await Area.findOne({
      _id: { $ne: id },
      name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
    });

    if (existingArea) {
      throw ApiError.conflict('An area with this name already exists.');
    }
  }

  const area = await Area.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!area) {
    throw ApiError.notFound('Area not found.');
  }

  return area;
};

const deleteArea = async (id: string) => {
  const area = await Area.findByIdAndDelete(id);
  if (!area) {
    throw ApiError.notFound('Area not found.');
  }
  return area;
};

export const AreaService = {
  getAllAreas,
  getSingleArea,
  createArea,
  updateArea,
  deleteArea,
};
