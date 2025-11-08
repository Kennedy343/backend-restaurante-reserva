import { Controller, Get, Body, Patch, UsePipes, ValidationPipe } from '@nestjs/common';
import { ConfiguracionService } from './configuracion.service';
import { UpdateConfiguracionDto } from './dto/update-configuracion.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Configuración')
@Controller('configuracion') // Ruta base: /api/v1/configuracion
export class ConfiguracionController {
  constructor(private readonly configuracionService: ConfiguracionService) {}

  /**
   * GET /configuracion
   * Obtiene la configuración actual del restaurante
   */
  @Get()
  findOne() {
    return this.configuracionService.findOne();
  }

  /**
   * PATCH /configuracion
   * Actualiza la configuración del restaurante
   */
  @Patch()
  // Usamos ValidationPipe para validar los DTOs anidados
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  update(@Body() updateConfiguracionDto: UpdateConfiguracionDto) {
    return this.configuracionService.update(updateConfiguracionDto);
  }
}