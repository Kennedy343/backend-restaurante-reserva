import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MesasModule } from './mesas/mesas.module';
import { ClientesModule } from './clientes/clientes.module';
import { ReservasModule } from './reservas/reservas.module';
// Importa aquí los otros módulos (Clientes, Reservas) cuando los creemos

@Module({
  imports: [
    // 1. Configuración para variables de entorno (.env)
    ConfigModule.forRoot({
      isGlobal: true, // Hace que .env esté disponible en todo el proyecto
    }),

    // 2. Configuración de TypeORM para PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'admin'),
        database: configService.get<string>('DB_NAME', 'reservas_db'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'], // Carga automática de entidades
        synchronize: true, // ¡Solo para desarrollo! Sincroniza el esquema de la BD.
        autoLoadEntities: true,
      }),
    }),

    // 3. Módulos de nuestra aplicación
    MesasModule,
    ClientesModule,
    ReservasModule,
    // ClientesModule,
    // ReservasModule,
    // AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}