import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { ConfigService } from '@nestjs/config';
import { Usuario } from '../usuarios/entities/usuario.entity';

// Esta interfaz define la información que hay dentro de nuestro token
export interface JwtPayload {
  sub: number; // ID del usuario
  email: string;
  rol: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly usuariosService: UsuariosService,
    configService: ConfigService,
  ) {
    // 1. OBTENER Y ASEGURAR EL SECRET
    const secret = configService.get<string>('JWT_SECRET');
    
    if (!secret) {
      // Esta verificación es crucial para evitar el error de tipado (y por seguridad)
      throw new Error('JWT_SECRET no está definido en las variables de entorno.');
    }

    // 2. CREAR OPCIONES Y LLAMAR A super()
    const options = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), 
      secretOrKey: secret, // <-- Pasamos el string asegurado
      ignoreExpiration: false, 
    };
    super(options); 
  }

  /**
   * Método que se ejecuta DESPUÉS de que el token ha sido verificado.
   */
  async validate(payload: JwtPayload): Promise<Omit<Usuario, 'password'>> {
    // Buscamos al usuario en la BD para asegurar que no esté inactivo o borrado
    const usuario = await this.usuariosService.findOneById(payload.sub);

    // findOneById() devuelve Usuario | null
    if (!usuario) { 
      throw new UnauthorizedException(
        'Token inválido o usuario inactivo/inexistente.',
      );
    }
    
    // Devolvemos el objeto de usuario (sin la contraseña)
    const { password, ...result } = usuario;
    return result;
  }
}