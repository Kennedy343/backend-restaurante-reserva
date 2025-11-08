import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
  } from 'class-validator';
  
  export class CreateClienteDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    readonly nombre: string;
  
    @IsString()
    @IsNotEmpty()
    // @IsPhoneNumber() // Podríamos añadir validación de teléfono más estricta
    readonly telefono: string;
  
    @IsEmail()
    @IsOptional()
    readonly email?: string;
  }