import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsString,
    MinLength,
  } from 'class-validator';
  import { Rol } from '../entities/usuario.entity'; // Importamos el enum
  
  export class CreateUsuarioDto {
    @IsEmail()
    @IsNotEmpty()
    readonly email: string;
  
    @IsString()
    @IsNotEmpty()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    readonly password: string;
  
    @IsEnum(Rol) // Valida que el rol sea 'admin' o 'staff'
    @IsNotEmpty()
    readonly rol: Rol;
  }
  