import { NextFunction, Request, Response, Router } from 'express';
import { AiControllers } from './ai.controller';
import { AiValidations } from './ai.validation';

const router = Router();

const validateChat = (req: Request, res: Response, next: NextFunction): void => {
  const result = AiValidations.chatValidation.safeParse({ body: req.body });

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: result.error.issues[0]?.message || 'Invalid request',
    });
    return;
  }

  req.body = result.data.body;
  next();
};

// Public route (chatbot is available on the public website)
router.post('/chat', validateChat, AiControllers.chatWithAi);

export const AiRoutes = router;