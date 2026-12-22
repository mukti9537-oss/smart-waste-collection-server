import dotenv from 'dotenv';

dotenv.config();

type NodeEnv = 'development' | 'test' | 'production';

interface EnvConfig {
  PORT: number;
  NODE_ENV: NodeEnv;
  DATABASE_URL: string;
  CLIENT_URL: string;
  AUTH_JWKS_URL: string;
  AUTH_ISSUER: string;
  AUTH_AUDIENCE: string;
}

const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;

  if (value === undefined || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value.trim();
};

const parsePort = (value: string): number => {
  const port = Number(value);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Invalid PORT value: ${value}`);
  }

  return port;
};

const rawNodeEnv = (process.env.NODE_ENV ?? 'development').trim();
if (!['development', 'test', 'production'].includes(rawNodeEnv)) {
  throw new Error(`Invalid NODE_ENV value: ${rawNodeEnv}`);
}

const env: EnvConfig = {
  PORT: parsePort(getEnv('PORT', '8000')),
  NODE_ENV: rawNodeEnv as NodeEnv,
  DATABASE_URL: getEnv('DATABASE_URL'),
  CLIENT_URL: getEnv('CLIENT_URL', 'http://localhost:3000'),
  AUTH_JWKS_URL: getEnv('AUTH_JWKS_URL'),
  AUTH_ISSUER: getEnv('AUTH_ISSUER'),
  AUTH_AUDIENCE: getEnv('AUTH_AUDIENCE'),
};

export default env;
