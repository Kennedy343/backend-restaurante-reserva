import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UsePipes,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';
import { ConsultasService } from './consultas.service';
import { DisponibilidadQueryDto } from './dto/disponibilidad-query.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Consultas') // (Opcional, para Swagger)
@Controller('consultas') // Ruta base: /api/v1/consultas
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  /**
   * GET /consultas/disponibilidad?fecha_hora=...&personas=...
   */
  @Get('disponibilidad')
  // Usa ValidationPipe para activar el DTO (disponibilidad-query.dto.ts)
  // transform: true -> convierte 'personas' de string a number
  @UsePipes(new ValidationPipe({ transform: true }))
  findDisponibilidad(@Query() queryDto: DisponibilidadQueryDto) {
    // El ValidationPipe se encarga de validar los datos antes de llegar aquí
    return this.consultasService.findDisponibilidad(queryDto);
  }

  /**
   * GET /consultas/reservas-dia?fecha=...
   */
  @Get('reservas-dia')
  findReservasDia(@Query('fecha') fecha: string) {
    // Validación simple de fecha
    if (!fecha || isNaN(new Date(fecha).getTime())) {
      throw new BadRequestException(
        'Formato de fecha inválido. Usar YYYY-MM-DD.',
      );
    }
    return this.consultasService.findReservasDia(fecha);
  }

  /**
   * GET /consultas/historial-cliente/:id
   */
  @Get('historial-cliente/:id')
  findHistorialCliente(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipe valida que el 'id' sea un número
    return this.consultasService.findHistorialCliente(id);
  }
}