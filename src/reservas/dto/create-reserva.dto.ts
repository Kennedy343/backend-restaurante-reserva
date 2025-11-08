import {
    IsDateString,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
  } from 'class-validator';
  import { EstadoReserva } from '../entities/reserva.entity';
  
  export class CreateReservaDto {
    @IsInt()
    @IsNotEmpty()
    readonly clienteId: number;
  
    @IsInt()
    @IsNotEmpty()
    readonly mesaId: number;
  
    @IsDateString() // Valida que sea un string en formato ISO 8601
    @IsNotEmpty()
    readonly fecha_hora: string; // Ej: "2025-11-10T19:00:00"
  
    @IsInt()
    @Min(1)
    readonly numero_personas: number;
  
    @IsOptional()
    @IsEnum(EstadoReserva)
    readonly estado?: EstadoReserva;
  
    @IsOptional()
    @IsString()
    readonly notas?: string;
  }