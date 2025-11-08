import { Module } from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reserva } from './entities/reserva.entity';
import { MesasModule } from '../mesas/mesas.module';
import { ClientesModule } from '../clientes/clientes.module';
import { ConfiguracionModule } from '../configuracion/configuracion.module'; // <-- ¡AÑADIR ESTA LÍNEA!

@Module({
  imports: [
    TypeOrmModule.forFeature([Reserva]),
    MesasModule,
    ClientesModule,
    ConfiguracionModule, // <-- ¡AÑADIR ESTA LÍNEA!
  ],
  controllers: [ReservasController],
  providers: [ReservasService],
})
export class ReservasModule {}
