import 'dotenv/config';
import pino from 'pino';

const isDevelopment = process.env.NODE_ENV === 'development';

export const appLogger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.body.password',
      'req.body.passwordHash',
      'req.body.refreshHash',
      'req.body.refreshToken',
      'req.body.accessToken',
      'password',
      'passwordHash',
      'refreshHash',
      'refreshToken',
      'accessToken',
      'user.passwordHash',
      'user.refreshHash',
    ],
    censor: '[REDACTED]',
  },
  ...(isDevelopment ? {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true, singleLine: true, translateTime: 'SYS:standard' },
    },
  } : {}),
});
