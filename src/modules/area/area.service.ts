import { Area } from "./area.model";

interface IArea {
  name: string;
}

const getAllAreas = async() => {
  const areas = await Area.find();
  return areas;
};
const createArea = async (payload: IArea) => {
   const existingArea = await Area.findOne({
    name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
  });

  if (existingArea) {
    throw new Error('An area with this name already exists');
  }
  const area = await Area.create(payload);
  return area;
};

export const AreaService = {
  getAllAreas,
  createArea,
};