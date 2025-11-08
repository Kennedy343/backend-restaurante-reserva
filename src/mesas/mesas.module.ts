import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MesasService } from './mesas.service';
import { MesasController } from './mesas.controller';
import { Mesa } from './entities/mesa.entity';

@Module({
  imports: [
    // Importa la entidad Mesa para que el servicio pueda usar el Repositorio
    TypeOrmModule.forFeature([Mesa]),
  ],
  controllers: [MesasController],
  providers: [MesasService],
  exports: [MesasService]
})
export class MesasModule {}