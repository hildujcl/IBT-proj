import 'dotenv/config';

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  jwtSecret: string;
  appBaseUrl: string;
  logLevel: string;
  corsOrigins: string[];
  wsCorsOrigins: string[];
  redisHost: string;
  redisPort: number;
  redisPassword?: string;
  aiProvider: 'fake' | 'openai';
  aiApiKey?: string;
  aiBaseUrl: string;
  aiModel: string;
  staffName: string;
  staffEmail: string;
  staffPassword: string;
  seedPassword: string;
  openApiExportOnly: boolean;
}

export const APP_CONFIG = Symbol('APP_CONFIG');

function requiredString(
  name: string,
  value: string | undefined,
  fallback: string,
): string {
  const result = value?.trim() || fallback;
  if (!result) throw new Error(`Configuration ${name} must not be empty.`);
  return result;
}

function integer(
  name: string,
  value: string | undefined,
  fallback: number,
  min: number,
): number {
  const result =
    value === undefined || value.trim() === '' ? fallback : Number(value);
  if (!Number.isInteger(result) || result < min) {
    throw new Error(
      `Configuration ${name} must be an integer greater than or equal to ${min}.`,
    );
  }
  return result;
}

function csv(value: string | undefined, fallback: string): string[] {
  return (value ?? fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function loadConfiguration(): AppConfig {
  const nodeEnvValue = process.env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(nodeEnvValue)) {
    throw new Error('NODE_ENV must be development, test, or production.');
  }

  const jwtSecret = requiredString('JWT_SECRET', process.env.JWT_SECRET, '');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }

  const seedPassword = requiredString(
    'SEED_PASSWORD',
    process.env.SEED_PASSWORD,
    'LocalOnly-ChangeMe-123!',
  );
  if (seedPassword.length < 12) {
    throw new Error('SEED_PASSWORD must contain at least 12 characters.');
  }

  const aiProvider = process.env.AI_PROVIDER ?? 'fake';
  if (aiProvider !== 'fake' && aiProvider !== 'openai') {
    throw new Error('AI_PROVIDER must be either fake or openai.');
  }

  const staffEmail = requiredString(
    'STAFF_EMAIL',
    process.env.STAFF_EMAIL,
    'staff@example.test',
  ).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staffEmail)) {
    throw new Error('STAFF_EMAIL must be a valid email address.');
  }

  return {
    nodeEnv: nodeEnvValue as AppConfig['nodeEnv'],
    port: integer('PORT', process.env.PORT, 3000, 1),
    jwtSecret,
    appBaseUrl: requiredString(
      'APP_BASE_URL',
      process.env.APP_BASE_URL,
      'http://localhost:3000',
    ),
    logLevel: requiredString('LOG_LEVEL', process.env.LOG_LEVEL, 'info'),
    corsOrigins: csv(
      process.env.CORS_ORIGINS,
      'http://localhost:3000,http://127.0.0.1:3000',
    ),
    wsCorsOrigins: csv(
      process.env.WS_CORS_ORIGINS,
      'http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500',
    ),
    redisHost: requiredString(
      'REDIS_HOST',
      process.env.REDIS_HOST,
      '127.0.0.1',
    ),
    redisPort: integer('REDIS_PORT', process.env.REDIS_PORT, 6379, 1),
    ...(process.env.REDIS_PASSWORD
      ? { redisPassword: process.env.REDIS_PASSWORD }
      : {}),
    aiProvider,
    ...(process.env.AI_API_KEY ? { aiApiKey: process.env.AI_API_KEY } : {}),
    aiBaseUrl: requiredString(
      'AI_BASE_URL',
      process.env.AI_BASE_URL,
      'https://api.openai.com/v1',
    ),
    aiModel: requiredString('AI_MODEL', process.env.AI_MODEL, 'gpt-4o-mini'),
    staffName: requiredString(
      'STAFF_NAME',
      process.env.STAFF_NAME,
      'Local Staff',
    ),
    staffEmail,
    staffPassword: requiredString(
      'STAFF_PASSWORD',
      process.env.STAFF_PASSWORD,
      seedPassword,
    ),
    seedPassword,
    openApiExportOnly: process.env.OPENAPI_EXPORT_ONLY === 'true',
  };
}

export const appConfig = Object.freeze(loadConfiguration());
