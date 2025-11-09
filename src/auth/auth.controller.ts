import { Controller, Post, Body, ValidationPipe, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto'; // <-- Importamos el DTO correcto
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth') // Ruta base: /api/v1/auth
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/login
   * Recibe email y password, devuelve un access_token (JWT)
   */
  @Post('login')
  // Usamos ValidationPipe para validar el LoginDto (email y pass)
  @UsePipes(ValidationPipe) 
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
