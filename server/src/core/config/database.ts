/**
 * Database Configuration
 * Configurazione e gestione connessione Prisma Client
 */

import { PrismaClient } from '@prisma/client';
import { env } from './enviroment';

/**
 * Prisma Client Singleton
 * Previene multiple istanze in development con hot-reload
 */
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * Crea o recupera istanza Prisma Client
 */
const createPrismaClient = () => {
  const prisma = new PrismaClient({
    log: env.isDevelopment
      ? ['query', 'info', 'warn', 'error']
      : ['warn', 'error'],
    errorFormat: env.isDevelopment ? 'pretty' : 'minimal',
  });

  // Log connessione in development
  if (env.isDevelopment) {
    console.info('✅ Prisma Client connesso al database');
  }

  return prisma;
};

/**
 * Istanza globale Prisma Client
 */
export const prisma = global.prisma || createPrismaClient();

/**
 * In development, salva l'istanza globalmente per evitare
 * multiple connessioni con hot-reload
 */
if (env.isDevelopment) {
  global.prisma = prisma;
}

/**
 * Gestione graceful shutdown
 */
export const disconnectDatabase = async () => {
  await prisma.$disconnect();
  if (env.isDevelopment) {
    console.info('❌ Prisma Client disconnesso');
  }
};

/**
 * Test connessione database
 */
export const testDatabaseConnection = async (): Promise<boolean> => {
  try {
    await prisma.$connect();
    console.info('✅ Test connessione database: SUCCESS');
    return true;
  } catch (error) {
    console.error('❌ Test connessione database: FAILED', error);
    return false;
  }
};

/**
 * Health check database
 */
export const checkDatabaseHealth = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  responseTime: number;
}> => {
  const start = Date.now();
  
  try {
    await prisma.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - start;
    
    return {
      status: 'healthy',
      responseTime,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      responseTime: Date.now() - start,
    };
  }
};