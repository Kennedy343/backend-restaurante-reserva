import { PartialType } from '@nestjs/mapped-types';
import { CreateReservaDto } from './create-reserva.dto';

// PartialType hace que todos los campos sean opcionales.
// NOTA: Para este DTO, NO PERMITIMOS cambiar clienteId o mesaId.
// Si quisiéramos ser estrictos, deberíamos crear un DTO específico
// solo con los campos que SÍ se pueden cambiar (ej. estado, notas).
export class UpdateReservaDto extends PartialType(CreateReservaDto) {}