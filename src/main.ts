import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS (útil para el frontend)
  app.enableCors();

  // Configuración de un prefijo global para la API (ej. /api/v1/mesas)
  app.setGlobalPrefix('api/v1');

  // Habilitar ValidationPipe globalmente
  // Esto hace que los DTOs funcionen automáticamente
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Ignora datos que no estén en el DTO
      forbidNonWhitelisted: true, // Lanza error si hay datos extra
      transform: true, // Transforma los tipos de datos (ej. string de URL a number)
    }),
  );

  await app.listen(process.env.PORT || 3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();