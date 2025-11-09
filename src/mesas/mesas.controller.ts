import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards, // <-- Necesario para la seguridad
} from '@nestjs/common';
import { MesasService } from './mesas.service';
import { CreateMesaDto } from './dto/create-mesa.dto';
import { UpdateMesaDto } from './dto/update-mesa.dto';
import { ApiTags } from '@nestjs/swagger';

// 1. Importar Guardias y Decoradores
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard'
import { CheckAbilities } from '../auth/decoradors/abilities.decorator'
import { Mesa } from './entities/mesa.entity'; // Entidad como sujeto para CASL

@ApiTags('Mesas')
@Controller('mesas')
// Proteger TODO el controlador con el Candado JWT y el Policía CASL
@UseGuards(JwtAuthGuard, RolesGuard)
export class MesasController {
  constructor(private readonly mesasService: MesasService) {}

  @Post()
  // Regla: STAFF puede CREAR (definido en casl-ability.factory.ts)
  @CheckAbilities({ action: 'create', subject: Mesa }) 
  create(@Body() createMesaDto: CreateMesaDto) {
    return this.mesasService.create(createMesaDto);
  }

  @Get()
  // Regla: STAFF y ADMIN pueden LEER
  @CheckAbilities({ action: 'read', subject: Mesa })
  findAll() {
    return this.mesasService.findAll();
  }

  @Get(':id')
  @CheckAbilities({ action: 'read', subject: Mesa })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mesasService.findOne(id);
  }

  @Patch(':id')
  // Regla: Solo ADMIN puede modificar/gestionar Mesas
  @CheckAbilities({ action: 'manage', subject: Mesa })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMesaDto: UpdateMesaDto,
  ) {
    return this.mesasService.update(id, updateMesaDto);
  }

  @Delete(':id')
  // Regla: Solo ADMIN puede BORRAR Mesas (STAFF tiene 'cannot delete')
  @CheckAbilities({ action: 'delete', subject: Mesa })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mesasService.remove(id);
  }
}