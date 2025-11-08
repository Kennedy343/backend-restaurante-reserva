import { PartialType } from '@nestjs/mapped-types';
import { DisponibilidadQueryDto } from './disponibilidad-query.dto';

export class UpdateConsultaDto extends PartialType(DisponibilidadQueryDto) {}
