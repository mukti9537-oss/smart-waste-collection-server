import type { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { CategoryService } from './category.service';

const getAllCategories = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.getAllCategories({
    isActive: req.query.isActive as string | undefined,
  });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Categories retrieved successfully.',
    data: result,
  });
});

const getActiveCategories = catchAsync(async (_req: Request, res: Response) => {
  const result = await CategoryService.getAllCategories({ isActive: 'true' });

  sendResponse({
    res,
    statusCode: 200,
    message: 'Active categories retrieved successfully.',
    data: result,
  });
});

const getSingleCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.getSingleCategory(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Category retrieved successfully.',
    data: result,
  });
});

const createCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.createCategory(req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: 'Category created successfully.',
    data: result,
  });
});

const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.updateCategory((req.params.id as string), req.body);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Category updated successfully.',
    data: result,
  });
});

const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.deleteCategory(req.params.id as string);

  sendResponse({
    res,
    statusCode: 200,
    message: 'Category deleted successfully.',
    data: result,
  });
});

export const CategoryController = {
  getAllCategories,
  getActiveCategories,
  getSingleCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};