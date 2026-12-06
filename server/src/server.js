import http from 'http';
import app from './app.js';
import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import { initSocketServer } from './sockets/index.js';
import { seedDatabaseIfEmpty } from './utils/seedDatabase.js';
import logger from './config/logger.js';

async function bootstrap() {
  try {
    await connectDatabase(env.mongodbUri);
    await seedDatabaseIfEmpty();
    const server = http.createServer(app);
    initSocketServer(server);

    server.listen(env.port, () => {
      logger.info(`StudySphere server listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    logger.error('Failed to start StudySphere server', { error: error.message });
    process.exit(1);
  }
}

bootstrap();
