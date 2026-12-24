import { z } from 'zod';

const chatValidation = z.object({
  body: z.object({
    message: z
      .string({ error: 'Message is required' })
      .trim()
      .min(1, 'Message cannot be empty')
      .max(1000, 'Message is too long'),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'model']),
          text: z.string().max(1000),
        }),
      )
      .max(10)
      .optional(),
  }),
});

export const AiValidations = {
  chatValidation,
};