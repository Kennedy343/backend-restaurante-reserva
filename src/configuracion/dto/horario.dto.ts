import { IsBoolean, IsString, Matches } from 'class-validator';

// Este DTO valida la estructura de CADA día dentro del JSON de horarios
export class HorarioDiaDto {
  @IsBoolean()
  abierto: boolean;

  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'El formato de hora "de" debe ser HH:mm (ej. "09:00" o "18:30")',
  })
  de: string;

  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'El formato de hora "a" debe ser HH:mm (ej. "09:00" o "18:30")',
  })
  a: string;
}