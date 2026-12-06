import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { corsOptions } from './config/cors.js';
import { apiLimiter } from './middlewares/rateLimitMiddleware.js';
import { sanitizeRequestMiddleware } from './helpers/sanitizeHelper.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
import apiRoutes from './routes/index.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(sanitizeRequestMiddleware);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api/v1', apiLimiter, apiRoutes);

// Public uploaded assets (note files are accessed via /api/v1/notes/:id/download for private checks)
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Serve built React frontend in single-service production deployments
const clientDistPath = path.resolve(process.cwd(), '../client/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
