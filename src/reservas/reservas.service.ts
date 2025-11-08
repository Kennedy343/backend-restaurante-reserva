import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Reserva } from './entities/reserva.entity';
import { ClientesService } from '../clientes/clientes.service'; // Importamos servicio
import { MesasService } from '../mesas/mesas.service'; // Importamos servicio
import { EstadoReserva } from './entities/reserva.entity';

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    // Inyectamos los servicios de Mesas y Clientes
    private readonly mesasService: MesasService,
    private readonly clientesService: ClientesService,
  ) {}

  async create(createReservaDto: CreateReservaDto): Promise<Reserva> {
    const { clienteId, mesaId, numero_personas, fecha_hora } = createReservaDto;

    // --- 1. Validar que la Mesa y el Cliente existan ---
    // (Usamos findOne de nuestros servicios, que ya maneja el NotFoundException)
    const mesa = await this.mesasService.findOne(mesaId);
    const cliente = await this.clientesService.findOne(clienteId);

    // --- 2. Validación de Capacidad ---
    if (numero_personas > mesa.capacidad) {
      throw new BadRequestException(
        `La mesa ${mesa.numero} solo tiene capacidad para ${mesa.capacidad} personas. Solicitadas: ${numero_personas}.`,
      );
    }

    // --- 3. Validación de Doble Reserva (Misma mesa, misma hora exacta) ---
    const fechaHoraDate = new Date(fecha_hora);
    const reservaExistente = await this.reservaRepository.findOne({
      where: {
        mesa: { id: mesaId },
        fecha_hora: fechaHoraDate,
        // Opcional: solo chequear si está activa
        // estado: In([EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA])
      },
    });

    if (reservaExistente) {
      throw new ConflictException(
        `La mesa ${mesa.numero} ya está reservada para esa fecha y hora.`,
      );
    }

    // --- 4. Validación Horarios Laborales (¡PENDIENTE!) ---
    // (Requerimiento: "Bloquear reservas en horarios no laborales")
    // (Implementaremos esto cuando tengamos el 'RestauranteConfigModule')
    // Por ahora, solo un log:
    console.log(
      'TODO: Implementar validación de horario laboral para',
      fechaHoraDate,
    );

    // --- Crear y Guardar ---
    try {
      const nuevaReserva = this.reservaRepository.create({
        ...createReservaDto,
        mesa: mesa, // Asignamos la entidad completa
        cliente: cliente, // Asignamos la entidad completa
        fecha_hora: fechaHoraDate, // Asignamos el objeto Date
      });
      return await this.reservaRepository.save(nuevaReserva);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Error al crear la reserva');
    }
  }

  async findAll(): Promise<Reserva[]> {
    // Usamos 'relations' para que TypeORM traiga los datos de la mesa y el cliente
    return this.reservaRepository.find({
      relations: ['cliente', 'mesa'],
    });
  }

  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservaRepository.findOne({
      where: { id },
      relations: ['cliente', 'mesa'],
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }
    return reserva;
  }

  // Actualizar una reserva (ej. cambiar estado a "confirmada" o "cancelada")
  async update(
    id: number,
    updateReservaDto: UpdateReservaDto,
  ): Promise<Reserva> {
    // NOTA: Si se actualiza fecha_hora, numero_personas o mesaId,
    // ¡deberíamos re-ejecutar todas las validaciones del create!
    // Por ahora, este update es simple (ej. cambiar estado o notas).

    const reserva = await this.reservaRepository.preload({
      id: id,
      ...updateReservaDto,
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }

    return this.reservaRepository.save(reserva);
  }

  async remove(id: number): Promise<{ message: string }> {
    const reserva = await this.findOne(id);
    await this.reservaRepository.remove(reserva);
    return { message: `Reserva con ID ${id} eliminada correctamente` };
  }
}