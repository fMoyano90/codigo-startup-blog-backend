import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/typeorm';
import { Connection } from 'typeorm';

@Injectable()
export class AppService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  getHello(): string {
    return 'Blog Backend - Código Startup API v1.0';
  }

  async getHealth() {
    const startTime = Date.now();

    try {
      // Check database connection
      const isDbConnected = this.connection.isInitialized;
      let dbStatus = 'down';
      let dbResponseTime = 0;

      if (isDbConnected) {
        const dbStartTime = Date.now();
        await this.connection.query('SELECT 1');
        dbResponseTime = Date.now() - dbStartTime;
        dbStatus = 'up';
      }

      const totalResponseTime = Date.now() - startTime;

      return {
        status: dbStatus === 'up' ? 'ok' : 'error',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: {
          status: dbStatus,
          responseTime: `${dbResponseTime}ms`,
          type: 'postgresql',
        },
        memory: {
          used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
          total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        },
        responseTime: `${totalResponseTime}ms`,
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: {
          status: 'down',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        responseTime: `${Date.now() - startTime}ms`,
      };
    }
  }
}
