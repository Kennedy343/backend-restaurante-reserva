import { PartialType } from '@nestjs/mapped-types';
import { CreateMesaDto } from './create-mesa.dto';

// PartialType hace que todos los campos de CreateMesaDto sean opcionales
export class UpdateMesaDto extends PartialType(CreateMesaDto) {}