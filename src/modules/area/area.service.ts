import { Area } from "./area.model";

interface IArea {
  name: string;
}

const getAllAreas = () => {
      const areas = [
    { id: 1, name: 'Dhaka' },
    { id: 2, name: 'Chittagong' },
  ];
  return areas;
};
const createArea = async (payload: IArea) => {
  const area = await Area.create(payload);
  return area;
};

export const AreaService = {
  getAllAreas,
  createArea,
};