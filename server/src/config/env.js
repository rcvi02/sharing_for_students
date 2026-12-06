import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studysphere',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || 'studysphere-dev-access-secret-change-in-prod',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || 'studysphere-dev-refresh-secret-change-in-prod',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@studysphere.app',
  aiApiKey: process.env.AI_API_KEY || '',
  aiApiBaseUrl: process.env.AI_API_BASE_URL || 'https://api.openai.com/v1',
  aiModel: process.env.AI_MODEL || 'gpt-4o-mini',
  maxFileSizeBytes: Number(process.env.MAX_FILE_SIZE_MB || 25) * 1024 * 1024,
};

export default env;
