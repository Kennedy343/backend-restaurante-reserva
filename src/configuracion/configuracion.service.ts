import {
  Injectable,
  Logger,
  OnModuleInit,
  NotFoundException, // <-- Importa NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Configuracion, HorarioDia } from './entities/configuracion.entity';
import { Repository } from 'typeorm';
import { UpdateConfiguracionDto } from './dto/update-configuracion.dto';

const DEFAULT_ID = 1; // Usaremos un ID fijo (1) para la única fila de config

const DEFAULT_CONFIG: Partial<Configuracion> = {
  id: DEFAULT_ID,
  nombre: 'Mi Restaurante',
  intervalo_reservas_minutos: 90,
  horarios: {
    lunes: { abierto: true, de: '18:00', a: '22:00' },
    martes: { abierto: true, de: '18:00', a: '22:00' },
    miercoles: { abierto: true, de: '18:00', a: '22:00' },
    jueves: { abierto: true, de: '18:00', a: '22:00' },
    viernes: { abierto: true, de: '18:00', a: '23:00' },
    sabado: { abierto: true, de: '12:00', a: '23:00' },
    domingo: { abierto: true, de: '12:00', a: '20:00' },
  },
};

@Injectable()
export class ConfiguracionService implements OnModuleInit {
  private readonly logger = new Logger(ConfiguracionService.name);

  constructor(
    @InjectRepository(Configuracion)
    private readonly configRepository: Repository<Configuracion>,
  ) {}

  /**
   * (Hook de NestJS) Se ejecuta cuando el módulo se inicia.
   * Nos aseguramos de que la configuración por defecto exista.
   */
  async onModuleInit() {
    const config = await this.configRepository.findOneBy({ id: DEFAULT_ID });
    if (!config) {
      this.logger.warn(
        'No se encontró configuración (ID=1). Creando configuración por defecto...',
      );
      const defaultConfig = this.configRepository.create(DEFAULT_CONFIG);
      await this.configRepository.save(defaultConfig);
      this.logger.log('Configuración por defecto creada.');
    } else {
      this.logger.log('Configuración cargada (ID=1).');
    }
  }

  /**
   * Obtiene la configuración actual (siempre ID 1)
   */
  async findOne(): Promise<Configuracion> {
    // --- ¡ESTA ES LA CORRECCIÓN! ---
    // Cambiamos 'findOneBy' por 'findOneByOrFail'.
    // Esto garantiza que devuelva 'Configuracion' o lance un error 404.
    try {
      return await this.configRepository.findOneByOrFail({ id: DEFAULT_ID });
    } catch (error) {
      // Esto solo pasaría si la BD está vacía y 'onModuleInit' falló
      this.logger.error(
        'Error crítico: No se encontró la configuración (ID=1) a pesar de onModuleInit.',
        error.stack,
      );
      throw new NotFoundException(
        'No se pudo encontrar la configuración del restaurante (ID=1).',
      );
    }
    // --- FIN DE LA CORRECIÓN ---
  }

  /**
   * Actualiza la configuración (siempre ID 1)
   */
  async update(
    updateConfigDto: UpdateConfiguracionDto,
  ): Promise<Configuracion> {
    // Obtenemos la config existente
    // Gracias al cambio en findOne(), 'configActual' NUNCA será 'null' aquí.
    const configActual = await this.findOne();

    // Hacemos un 'merge' profundo si se actualizan los horarios
    const dtoConMerge = {
      ...updateConfigDto,
      horarios: {
        ...configActual.horarios, // Horarios existentes
        ...updateConfigDto.horarios, // Horarios nuevos (sobreescriben)
      },
    };

    const configPreload = await this.configRepository.preload({
      id: DEFAULT_ID,
      ...dtoConMerge,
    });

    // Esta es la corrección del error ANTERIOR (para 'preload')
    if (!configPreload) {
      // Esto no debería pasar si onModuleInit funcionó
      throw new NotFoundException(
        'No se encontró la configuración (ID=1) para actualizar.',
      );
    }

    // Ahora TypeScript sabe que 'configPreload' es de tipo 'Configuracion'
    return this.configRepository.save(configPreload);
  }
}
