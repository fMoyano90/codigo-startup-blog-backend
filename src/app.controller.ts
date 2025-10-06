import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Mensaje de bienvenida',
    description: 'Retorna un mensaje de bienvenida de la API',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensaje de bienvenida',
    schema: {
      example: 'Hello World from Blog Backend!',
    },
  })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiOperation({
    summary: 'Health check del sistema',
    description:
      'Verifica el estado de la aplicación y la conexión a la base de datos',
  })
  @ApiResponse({
    status: 200,
    description: 'Sistema funcionando correctamente',
    schema: {
      example: {
        status: 'ok',
        timestamp: '2025-10-02T10:00:00.000Z',
        uptime: 123.456,
        database: 'connected',
        memory: {
          used: 50.5,
          total: 100,
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description: 'Servicio no disponible',
  })
  async getHealth() {
    return this.appService.getHealth();
  }
}
