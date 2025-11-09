import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Tus módulos existentes
import { MesasModule } from './mesas/mesas.module';
import { ClientesModule } from './clientes/clientes.module';
import { ReservasModule } from './reservas/reservas.module';
import { ConsultasModule } from './consultas/consultas.module';
import { ConfiguracionModule } from './configuracion/configuracion.module';
import { UsuariosModule } from './usuarios/usuarios.module';
// El nuevo módulo
import { AuthModule } from './auth/auth.module'; // <-- ¡AÑADIR ESTA LÍNEA!
import { AbilityModule } from './ability/ability.module';

@Module({
  imports: [
    // 1. Configuración de variables de entorno
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 2. Configuración de la Base de Datos (TypeOrm)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
        autoLoadEntities: true,
      }),
    }),

    // 3. Módulos de nuestra aplicación
    MesasModule,
    ClientesModule,
    ReservasModule,
    ConsultasModule,
    ConfiguracionModule,
    UsuariosModule,
    AuthModule,
    AbilityModule, 
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}