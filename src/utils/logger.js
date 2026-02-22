const pino = require('pino');

const isDev = process.env.NODE_ENV !== 'production';

const pinoTransport = isDev
    ? {
          target: 'pino-pretty',
          options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
          },
      }
    : undefined;

const pinoLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport: pinoTransport,
});

/**
 * Custom logger wrapper
 * Ensures the format logger.info(context, message, data)
 */
const logger = {
    info: (context, message, data = {}) => {
        pinoLogger.info({ context, data }, message);
    },
    error: (context, message, error = {}) => {
        // Handle actual Error objects
        const errorData = error instanceof Error 
            ? { message: error.message, stack: error.stack } 
            : error;
        pinoLogger.error({ context, error: errorData }, message);
    },
    warn: (context, message, data = {}) => {
        pinoLogger.warn({ context, data }, message);
    },
    debug: (context, message, data = {}) => {
        pinoLogger.debug({ context, data }, message);
    }
};

module.exports = logger;
