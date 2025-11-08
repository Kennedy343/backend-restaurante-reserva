import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Reserva, EstadoReserva } from './entities/reserva.entity';
import { Repository } from 'typeorm';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { MesasService } from '../mesas/mesas.service';
import { ClientesService } from '../clientes/clientes.service';
import { ConfiguracionService } from '../configuracion/configuracion.service'; // <-- ¡IMPORTADO!

// Helper para mapear getUTCDay() (0=Domingo) a nuestros nombres de días
const DIAS_SEMANA = [
  'domingo',
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
];

@Injectable()
export class ReservasService {
  private readonly logger = new Logger(ReservasService.name);

  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    private readonly mesasService: MesasService,
    private readonly clientesService: ClientesService,
    private readonly configuracionService: ConfiguracionService, // <-- ¡INYECTADO!
  ) {}

  async create(dto: CreateReservaDto): Promise<Reserva> {
    const { clienteId, mesaId, fecha_hora, numero_personas } = dto;
    const reservaFecha = new Date(fecha_hora); // Convertir string ISO a objeto Date

    // --- 1. VALIDACIÓN DE HORARIO LABORAL (NUEVA LÓGICA) ---
    // (Reemplazamos el 'TODO')

    // 1.1. Obtener la configuración
    const config = await this.configuracionService.findOne();

    // 1.2. Obtener el día de la semana (ej: 'lunes')
    // Usamos getUTCDay() para ser consistentes, ya que las fechas son UTC (con 'Z')
    const diaSemana = DIAS_SEMANA[reservaFecha.getUTCDay()];
    const horarioDia = config.horarios[diaSemana];

    // 1.3. Validar si el restaurante está abierto ese día
    if (!horarioDia || !horarioDia.abierto) {
      throw new BadRequestException(
        `El restaurante está cerrado los ${diaSemana}.`,
      );
    }

    // 1.4. Validar la hora de apertura y cierre
    // Convertir 'HH:mm' a minutos desde la medianoche
    const [horaAbre, minAbre] = horarioDia.de.split(':').map(Number);
    const minutosAbre = horaAbre * 60 + minAbre;

    const [horaCierra, minCierra] = horarioDia.a.split(':').map(Number);
    const minutosCierra = horaCierra * 60 + minCierra;

    // Convertir la hora de la reserva a minutos desde la medianoche (UTC)
    const minutosReserva =
      reservaFecha.getUTCHours() * 60 + reservaFecha.getUTCMinutes();

    // 1.5. Comparar
    if (minutosReserva < minutosAbre) {
      throw new BadRequestException(
        `El restaurante abre a las ${horarioDia.de}. La reserva es demasiado temprano.`,
      );
    }

    // Comprobamos que la reserva (incluyendo el intervalo) quepa antes del cierre
    const minutosReservaFin =
      minutosReserva + config.intervalo_reservas_minutos;

    if (minutosReservaFin > minutosCierra) {
      throw new BadRequestException(
        `El restaurante cierra a las ${horarioDia.a}. La reserva (más el intervalo de ${config.intervalo_reservas_minutos} min) es demasiado tarde.`,
      );
    }

    this.logger.log(`Validación de horario superada para: ${fecha_hora}`);
    // --- FIN DE LA NUEVA LÓGICA DE HORARIOS ---

    // --- 2. VALIDACIONES EXISTENTES ---

    // 2.1. Validar que el cliente y la mesa existan
    const cliente = await this.clientesService.findOne(clienteId);
    const mesa = await this.mesasService.findOne(mesaId);

    // 2.2. Validar capacidad
    // REQUERIMIENTO: Validar capacidad de mesa vs numero de personas
    if (mesa.capacidad < numero_personas) {
      throw new BadRequestException(
        `La mesa N° ${mesa.numero} solo tiene capacidad para ${mesa.capacidad} personas (se solicitaron ${numero_personas}).`,
      );
    }

    // 2.3. Validar doble reserva
    // REQUERIMIENTO: No permitir doble reserva en mismo horario
    const reservaExistente = await this.findReservaEnRango(
      mesaId,
      reservaFecha,
      config.intervalo_reservas_minutos,
    );

    if (reservaExistente) {
      throw new ConflictException(
        `La mesa N° ${mesa.numero} ya está reservada en ese horario.`,
      );
    }

    // --- 3. CREAR LA RESERVA ---
    try {
      const nuevaReserva = this.reservaRepository.create({
        cliente,
        mesa,
        fecha_hora: reservaFecha,
        numero_personas,
        estado: EstadoReserva.PENDIENTE,
        // Esta línea ya no da error gracias al cambio en la entidad
        notas: dto.notas || null,
      });

      return await this.reservaRepository.save(nuevaReserva);
    } catch (error) {
      this.logger.error('Error al guardar la reserva:', error.stack);
      throw new InternalServerErrorException('Error interno al crear la reserva.');
    }
  }

  // --- Métodos findAll, findOne, update, remove ---

  findAll(): Promise<Reserva[]> {
    return this.reservaRepository.find({
      relations: ['cliente', 'mesa'],
      order: { fecha_hora: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservaRepository.findOne({
      where: { id },
      relations: ['cliente', 'mesa'],
    });
    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada.`);
    }
    return reserva;
  }

  async update(
    id: number,
    updateReservaDto: UpdateReservaDto,
  ): Promise<Reserva> {
    const reserva = await this.findOne(id);
    const updatedReserva = this.reservaRepository.merge(
      reserva,
      updateReservaDto,
    );
    return this.reservaRepository.save(updatedReserva);
  }

  async remove(id: number): Promise<{ message: string }> {
    const reserva = await this.findOne(id);
    await this.reservaRepository.remove(reserva);
    return { message: `Reserva ${id} eliminada permanentemente.` };
  }

  // --- Helper para buscar solapamiento de rangos ---
  private async findReservaEnRango(
    mesaId: number,
    fechaConsulta: Date,
    intervaloMinutos: number,
  ): Promise<Reserva | null> {
    const fechaFinConsulta = new Date(
      fechaConsulta.getTime() + intervaloMinutos * 60 * 1000,
    );
    
    const fechaInicioBuffer = new Date(
       fechaConsulta.getTime() - intervaloMinutos * 60 * 1000,
    );

    return this.reservaRepository
      .createQueryBuilder('reserva')
      .where('reserva.mesaId = :mesaId', { mesaId })
      .andWhere('reserva.estado IN (:...estados)', {
        estados: [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA],
      })
      .andWhere('reserva.fecha_hora < :fechaFinConsulta', { fechaFinConsulta })
      .andWhere(
        'reserva.fecha_hora > :fechaInicioBuffer',
        { fechaInicioBuffer },
      )
      .getOne(); // getOne() devuelve Entidad | null
  }
}
