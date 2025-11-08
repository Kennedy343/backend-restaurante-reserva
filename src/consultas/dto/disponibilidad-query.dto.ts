import { IsDateString, IsInt, IsNotEmpty, Min } from 'class-validator';
import { Type } from 'class-transformer';

// Este DTO valida los query params de la URL
// Ej: /consultas/disponibilidad?fecha_hora=...&personas=...
export class DisponibilidadQueryDto {
  /**
   * Fecha y hora para la cual se consulta la disponibilidad.
   * @example "2025-12-24T19:00:00.000Z"
   */
  @IsDateString() // Debe ser un string de fecha ISO
  @IsNotEmpty()
  fecha_hora: string;

  /**
   * Número de personas para la reserva.
   * @example 4
   */
  @IsInt() // Debe ser un entero
  @Min(1) // Debe ser al menos 1
  @Type(() => Number) // Transforma el string de la URL a 'number'
  @IsNotEmpty()
  personas: number;
}