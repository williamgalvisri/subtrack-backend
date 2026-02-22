const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const pino = require('pino');
const responseHandler = require('./middlewares/responseHandler');
const logger = require('./utils/logger');
const { clerkMiddleware } = require('@clerk/express');
const requireAuth = require('./middlewares/authMiddleware');
const { clerkWebhookController } = require('./controllers/webhookController');

const app = express();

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

const basePinoLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport: pinoTransport,
});

// Middlewares
app.use(cors());

// clerk webhook debe ir antes de express.json() para conservar req.body crudo
app.post('/api/webhooks/clerk', express.raw({ type: 'application/json' }), clerkWebhookController);

app.use(express.json());
app.use(clerkMiddleware());

// Request logging middleware
app.use(pinoHttp({
    logger: basePinoLogger,
    autoLogging: false, // Optional: customize what requests it logs
}));

// Add standard res.success/res.error handlers
app.use(responseHandler);

const healthRoutes = require('./routes/health');
const subscriptionRoutes = require('./routes/subscriptions');

// Add routes here later
app.use('/api/health', healthRoutes); // Unprotected generic health route
app.use('/api/subscriptions', subscriptionRoutes);

// Protected API routes test (to be expanded later)
app.get('/api/protected', requireAuth, (req, res) => {
    res.success({ message: `Hello authenticated user! Your clerk ID is ${req.auth.userId}` });
});

// Root / health fallback if no router matches
app.get('/', (req, res) => {
    res.success({ message: 'SubTrack API Base' });
});

// 404 Handler
app.use((req, res) => {
    res.error({
        statusCode: 404,
        message: 'Endpoint not found'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    logger.error('ErrorHandler', 'Unhandled exception', err);
    res.error({
        statusCode: 500,
        message: 'Internal server error'
    });
});

module.exports = app;
