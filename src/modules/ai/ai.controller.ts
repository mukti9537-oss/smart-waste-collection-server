import { NextFunction, Request, Response } from 'express';
import { AiServices } from './ai.service';

// Public: AI Waste Management Assistant chat
const chatWithAi = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, history } = req.body as {
      message: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
    };

    const result = await AiServices.askGemini(message, history || []);

    res.status(200).json({
      success: true,
      message: 'AI reply generated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const AiControllers = {
  chatWithAi,
};