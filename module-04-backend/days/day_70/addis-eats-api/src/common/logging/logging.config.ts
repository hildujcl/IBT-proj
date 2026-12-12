import pino from 'pino';
import { appConfig } from '../../config/configuration';

const isDevelopment = appConfig.nodeEnv === 'development';

export const appLogger = pino({
  level: appConfig.logLevel,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers["x-api-key"]',
      'req.body.phone',
      'req.body.teleBirrPhone',
      'req.body.telebirrPhone',
      'req.body.phoneNumber',
      'req.body.customerPhone',
      'req.body.mobile',
      'req.body.mobileNumber',
      'req.body.*.phone',
    ],
    censor: '[REDACTED]',
  },
  ...(isDevelopment
    ? {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, singleLine: true, translateTime: 'SYS:standard' },
        },
      }
    : {}),
});
