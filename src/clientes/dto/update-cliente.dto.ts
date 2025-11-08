import { PartialType } from '@nestjs/mapped-types';
import { CreateClienteDto } from './create-cliente.dto';

// PartialType hace que todos los campos de CreateClienteDto sean opcionales
export class UpdateClienteDto extends PartialType(CreateClienteDto) {}