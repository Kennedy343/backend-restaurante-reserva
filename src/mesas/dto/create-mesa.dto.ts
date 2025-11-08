import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
  } from 'class-validator';
  
  export class CreateMesaDto {
    @IsString()
    @IsNotEmpty()
    readonly numero: string;
  
    @IsInt()
    @Min(1, { message: 'La capacidad debe ser al menos 1' })
    @IsNotEmpty()
    readonly capacidad: number;
  
    @IsString()
    @IsOptional()
    readonly ubicacion?: string;
  }