import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { Reserva } from './entities/reserva.entity';
import { MesasModule } from '../mesas/mesas.module'; // Importamos MesasModule
import { ClientesModule } from '../clientes/clientes.module'; // Importamos ClientesModule

@Module({
  imports: [
    TypeOrmModule.forFeature([Reserva]),
    MesasModule, // Necesitamos MesasService
    ClientesModule, // Necesitamos ClientesService
  ],
  controllers: [ReservasController],
  providers: [ReservasService],
})
export class ReservasModule {}