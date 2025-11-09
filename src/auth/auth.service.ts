import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Valida si un usuario existe y la contraseña es correcta.
   * @param email Email del usuario
   * @param pass Contraseña en texto plano
   * @returns El objeto de usuario (sin la contraseña) o null
   */

  // Añadimos '| null' al tipo de retorno
  async validateUser(
    email: string,
    pass: string,
  ): Promise<Omit<Usuario, 'password'> | null> {
    const usuario = await this.usuariosService.findOneByEmail(email);

    if (usuario && (await bcrypt.compare(pass, usuario.password))) {
      // Si la validación es exitosa, devolvemos el usuario
      // PERO quitamos la contraseña del objeto antes de devolverla.
      const { password, ...result } = usuario;
      return result;
    }
    // Si el usuario no existe o la contraseña no coincide
    return null; // <-- Ahora esto es válido
  }

  /**
   * Maneja la lógica de login y genera un token JWT.
   * @param loginDto
   * @returns Un objeto con el access_token
   */
  async login(loginDto: LoginDto) {
    // 1. Validar el usuario
    const usuario = await this.validateUser(loginDto.email, loginDto.password);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2. Crear el "payload" del token
    // Esta es la información que guardaremos dentro del token.
    const payload = {
      sub: usuario.id, // 'subject' (identificador) es el ID del usuario
      email: usuario.email,
      rol: usuario.rol,
    };

    // 3. Firmar y devolver el token
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}