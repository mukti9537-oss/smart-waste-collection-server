import { NextFunction, Request , Response } from "express";
import { AreaService } from "./area.service";

const getAllAreas = async(req:Request, res: Response, next: NextFunction) => {

try{
  const result = await AreaService.getAllAreas();
      res.status(200).json({
    success: true,
    data: result,
  });
} catch (error) {
  next(error);
}
};
const createArea = async(req:Request, res: Response, next: NextFunction) => {

try{

  const result = await AreaService.createArea(req.body);
      res.status(200).json({
    success: true,
    data: result,
  });
} catch (error) {
  next(error);
}
};

export const AreaController = {
  getAllAreas,
  createArea,
};