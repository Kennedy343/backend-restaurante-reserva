import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Usuarios')
@Controller('usuarios')
// ¡IMPORTANTE! Esto activa el @Exclude() de la entidad Usuario
// para que la contraseña no se devuelva en las respuestas.
@UseInterceptors(ClassSerializerInterceptor)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  /**
   * POST /usuarios
   * Crea un nuevo usuario (personal del restaurante)
   */
  @Post()
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  /**
   * GET /usuarios
   * Obtiene la lista de todos los usuarios
   */
  @Get()
  findAll() {
    // TODO: Proteger esta ruta para que solo la vean los ADMIN
    return this.usuariosService.findAll();
  }
}
