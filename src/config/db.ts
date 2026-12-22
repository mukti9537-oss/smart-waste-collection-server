import dns from 'dns';
// DNS workaround retained for environments where MongoDB Atlas SRV resolution fails.
dns.setServers(['8.8.8.8', '1.1.1.1']);

import mongoose from 'mongoose';
import env from './env';

const connectDB = async (): Promise<void> => {
  try {
    mongoose.set('strictQuery', true);
    const connection = await mongoose.connect(env.DATABASE_URL);
    console.log(`[db] MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error('[db] MongoDB connection failed:', error);
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log('[db] MongoDB disconnected');
};

export default connectDB;
