import { NextFunction, Request , Response } from "express";
import { AreaService } from "./area.service";

const getAllAreas = (req:Request, res: Response, next: NextFunction) => {

try{
      res.status(200).json({
    success: true,
    data: AreaService.getAllAreas(),
  });
} catch (error) {
  next(error);
}
};

export const AreaController = {
  getAllAreas,
};