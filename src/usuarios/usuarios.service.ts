import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from './entities/usuario.entity';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  /**
   * Crea un nuevo usuario y encripta la contraseña
   */
  async create(createUsuarioDto: CreateUsuarioDto): Promise<Usuario> {
    const { email, password, rol } = createUsuarioDto;

    // 1. Encriptar la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 2. Crear la nueva entidad
    const nuevoUsuario = this.usuarioRepository.create({
      email,
      password: hashedPassword, // Guardamos la contraseña encriptada
      rol,
    });

    // 3. Guardar en la BD
    try {
      return await this.usuarioRepository.save(nuevoUsuario);
    } catch (error) {
      // Manejar error de email duplicado (código 23505 en PostgreSQL)
      if (error.code === '23505') {
        throw new ConflictException('El correo electrónico ya está en uso');
      }
      this.logger.error('Error al crear el usuario', error.stack);
      throw new InternalServerErrorException(
        'Error al crear el usuario',
        error,
      );
    }
  }

  /**
   * Encuentra todos los usuarios (para admin)
   */
  findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find();
  }

  /**
   * Encuentra un usuario por email (para el Login)
   */
  // --- ¡CORRECCIÓN AQUÍ! ---
  findOneByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({ where: { email, isActive: true } });
  }

  /**
   * Encuentra un usuario por ID
   */
  // --- ¡CORRECCIÓN AQUÍ! ---
  findOneById(id: number): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ id, isActive: true });
  }
}
