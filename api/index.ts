import type { Request, Response } from 'express';
import app from '../src/app';
import connectDB from '../src/config/db';

let dbPromise: Promise<void> | null = null;

function ensureDB(): Promise<void> {
  if (!dbPromise) {
    dbPromise = connectDB().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export default async function handler(req: Request, res: Response) {
  await ensureDB();
  return app(req, res);
}