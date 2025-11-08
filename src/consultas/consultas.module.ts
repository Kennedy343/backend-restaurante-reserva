import { Module } from '@nestjs/common';
import { ConsultasController } from './consultas.controller';
import { ConsultasService } from './consultas.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reserva } from '../reservas/entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
// Importamos ClientesModule para poder inyectar ClientesService
import { ClientesModule } from '../clientes/clientes.module';

@Module({
  imports: [
    // Importamos las entidades que este servicio necesitará consultar
    TypeOrmModule.forFeature([Reserva, Mesa, Cliente]),

    // Importamos ClientesModule (que ya debe exportar ClientesService)
    // para que ConsultasService pueda usar ClientesService.
    ClientesModule,
  ],
  controllers: [ConsultasController],
  providers: [ConsultasService],
})
export class ConsultasModule {}