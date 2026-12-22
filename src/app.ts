import cors from 'cors';
import express, { type Application, type Request, type Response } from 'express';
import env from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/not-found.middleware';
import router from './routes';

const app: Application = express();

app.set('trust proxy', 1);

// CORS: allow the frontend client to call the API with Authorization headers.
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Body parsers.
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Root endpoint (simple service identifier).
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Smart Waste Collection & Recycling Platform API',
  });
});

// API routes (versioned).
app.use('/api/v1', router);

// 404 and centralized error handling.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
