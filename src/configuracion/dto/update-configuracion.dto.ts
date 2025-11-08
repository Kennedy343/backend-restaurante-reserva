import {
    IsInt,
    IsObject,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  import { HorarioDiaDto } from './horario.dto';
  
  // Usamos un 'Record' para validar que el objeto 'horarios'
  // tenga 'string' como claves (lunes, martes...)
  // y 'HorarioDiaDto' como valores.
  class HorariosDto {
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    lunes?: HorarioDiaDto;
  
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    martes?: HorarioDiaDto;
    
    // ... (Repetir para miércoles, jueves, viernes, sábado, domingo)
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    miercoles?: HorarioDiaDto;
  
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    jueves?: HorarioDiaDto;
  
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    viernes?: HorarioDiaDto;
  
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    sabado?: HorarioDiaDto;
  
    @IsOptional()
    @ValidateNested()
    @Type(() => HorarioDiaDto)
    domingo?: HorarioDiaDto;
  }
  
  
  export class UpdateConfiguracionDto {
    @IsString()
    @IsOptional()
    nombre?: string;
  
    @IsObject()
    @ValidateNested() // <-- Valida el DTO anidado
    @Type(() => HorariosDto) // <-- Le dice cómo transformar el objeto
    @IsOptional()
    horarios?: HorariosDto;
  
    @IsInt()
    @Min(15) // Mínimo 15 minutos por reserva
    @IsOptional()
    intervalo_reservas_minutos?: number;
  }