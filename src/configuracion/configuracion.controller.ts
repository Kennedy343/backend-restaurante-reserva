import { Controller, Get, Body, Patch, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common'; // <-- ¡AÑADIR UseGuards AQUÍ!
import { ConfiguracionService } from './configuracion.service';
import { UpdateConfiguracionDto } from './dto/update-configuracion.dto';
import { ApiTags } from '@nestjs/swagger';

// 1. Importar Guardias y Decoradores
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'; // El Candado JWT
import { RolesGuard } from '../auth/guards/roles.guard';     // El Policía CASL
import { CheckAbilities } from '../auth/decoradors/abilities.decorator';
import { Configuracion } from './entities/configuracion.entity'; // La entidad para CASL

@ApiTags('Configuración')
@Controller('configuracion')
// ¡CRÍTICO! Aplicar el Candado JWT y el Policía CASL a TODO el controlador
@UseGuards(JwtAuthGuard, RolesGuard)
export class ConfiguracionController {
  constructor(private readonly configuracionService: ConfiguracionService) {}

  /**
   * GET /configuracion
   */
  @Get()
  // REGLA: Solo ADMIN tiene el permiso 'manage' para Configuracion (lectura y escritura).
  @CheckAbilities({ action: 'manage', subject: Configuracion })
  findOne() {
    return this.configuracionService.findOne();
  }

  /**
   * PATCH /configuracion
   */
  @Patch()
  // REGLA: Solo ADMIN puede modificar.
  @CheckAbilities({ action: 'manage', subject: Configuracion }) 
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  update(@Body() updateConfiguracionDto: UpdateConfiguracionDto) {
    return this.configuracionService.update(updateConfiguracionDto);
  }
}