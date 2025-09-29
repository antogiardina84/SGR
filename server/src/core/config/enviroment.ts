/**
 * Environment Configuration
 * Gestione centralizzata variabili ambiente con validazione
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Carica variabili ambiente
dotenv.config({ path: resolve(__dirname, '../../../.env') });

interface EnvironmentConfig {
  // Server
  port: number;
  nodeEnv: string;
  isDevelopment: boolean;
  isProduction: boolean;

  // Database
  databaseUrl: string;

  // JWT
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;

  // CORS
  corsOrigin: string;
  corsCredentials: boolean;

  // File Upload
  maxFileSize: number;
  uploadDir: string;
  allowedFileTypes: string[];

  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;

  // Security
  bcryptRounds: number;

  // Business
  defaultTimezone: string;
  currency: string;
  weightUnit: string;
}

/**
 * Valida e restituisce la configurazione ambiente
 */
function loadEnvironment(): EnvironmentConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';

  // Validazione variabili critiche
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL non definita nelle variabili ambiente');
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET deve essere almeno 32 caratteri');
  }

  return {
    // Server
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv,
    isDevelopment: nodeEnv === 'development',
    isProduction: nodeEnv === 'production',

    // Database
    databaseUrl: process.env.DATABASE_URL,

    // JWT
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

    // CORS
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    corsCredentials: process.env.CORS_CREDENTIALS === 'true',

    // File Upload
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB default
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    allowedFileTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,application/pdf')
      .split(',')
      .map((type) => type.trim()),

    // Rate Limiting
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 min
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

    // Security
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),

    // Business
    defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Europe/Rome',
    currency: process.env.CURRENCY || 'EUR',
    weightUnit: process.env.WEIGHT_UNIT || 'kg',
  };
}

// Export configurazione validata
export const env = loadEnvironment();

// Log configurazione in development (senza secrets)
if (env.isDevelopment) {
  console.info('🔧 Environment Configuration:', {
    nodeEnv: env.nodeEnv,
    port: env.port,
    corsOrigin: env.corsOrigin,
    timezone: env.defaultTimezone,
  });
}