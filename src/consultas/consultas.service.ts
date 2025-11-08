import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Repository, Between } from 'typeorm';
import { Reserva, EstadoReserva } from '../reservas/entities/reserva.entity';
import { DisponibilidadQueryDto } from './dto/disponibilidad-query.dto';
import { ClientesService } from '../clientes/clientes.service'; // Importamos el servicio

@Injectable()
export class ConsultasService {
  constructor(
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    // Inyectamos ClientesService para validar que el cliente exista
    private readonly clientesService: ClientesService,
  ) {}

  /**
   * REQUERIMIENTO: Disponibilidad de mesas por fecha/hora
   *
   * Encuentra mesas que cumplan dos condiciones:
   * 1. Tienen capacidad suficiente.
   * 2. NO tienen una reserva activa ('pendiente' o 'confirmada') en la hora solicitada.
   */
  async findDisponibilidad(
    queryDto: DisponibilidadQueryDto,
  ): Promise<Mesa[]> {
    const { fecha_hora, personas } = queryDto;
    const fechaConsulta = new Date(fecha_hora);

    // Asumimos que una reserva bloquea una mesa por 1.5 horas (90 minutos).
    // TODO: Esto debería ser configurable en el futuro.
    const fechaFinConsulta = new Date(
      fechaConsulta.getTime() + 90 * 60 * 1000,
    );

    // Lógica de "solapamiento" de rangos:
    // (A_inicio < B_fin) Y (A_fin > B_inicio)
    // A = Reserva existente, B = Nueva consulta
    const reservasSolapadas = await this.reservaRepository
      .createQueryBuilder('reserva')
      .select('reserva.mesa')// Solo nos interesa el ID de la mesa
      .where('reserva.estado IN (:...estados)', {
        estados: [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA],
      })
      // (A_inicio < B_fin)
      .andWhere('reserva.fecha_hora < :fechaFinConsulta', { fechaFinConsulta })
      // (A_fin > B_inicio) -> (reserva.fecha_hora + 90min > fechaConsulta)
      // Lo calculamos como: reserva.fecha_hora > (fechaConsulta - 90min)
      .andWhere(
        'reserva.fecha_hora > :fechaInicioConsultaBuffer',
        {
          fechaInicioConsultaBuffer: new Date(
            fechaConsulta.getTime() - 90 * 60 * 1000, // B_inicio - 90min
          ),
        },
      )
      .getRawMany(); // getRawMany es más eficiente que getMany

    // Extraemos los IDs de las mesas ocupadas
    const idsOcupados = reservasSolapadas.map((r) => r.reserva_mesaId);

    // 2. Buscar todas las mesas que...
    const qbMesas = this.mesaRepository.createQueryBuilder('mesa');
    // ...tengan capacidad suficiente
    qbMesas.where('mesa.capacidad >= :personas', { personas });

    // ...y NO estén en la lista de IDs ocupados
    if (idsOcupados.length > 0) {
      qbMesas.andWhere('mesa.id NOT IN (:...idsOcupados)', { idsOcupados });
    }

    // Retorna las mesas disponibles
    return qbMesas.getMany();
  }

  /**
   * REQUERIMIENTO: Reservas del día
   * Busca todas las reservas para una fecha dada (ignora la hora).
   */
  async findReservasDia(fecha: string): Promise<Reserva[]> {
    const diaInicio = new Date(fecha);
    diaInicio.setUTCHours(0, 0, 0, 0); // Ej: 2025-12-24 00:00:00 GTM

    const diaFin = new Date(fecha);
    diaFin.setUTCHours(23, 59, 59, 999); // Ej: 2025-12-24 23:59:59 GTM

    return this.reservaRepository.find({
      where: {
        fecha_hora: Between(diaInicio, diaFin), // Busca entre las dos fechas
      },
      relations: ['cliente', 'mesa'], // Carga los datos del cliente y la mesa
      order: {
        fecha_hora: 'ASC', // Ordena por hora
      },
    });
  }

  /**
   * REQUERIMIENTO: Historial de cliente
   * Busca todas las reservas de un cliente específico.
   */
  async findHistorialCliente(clienteId: number): Promise<Reserva[]> {
    // 1. Validar que el cliente exista (reutilizando la lógica de ClientesService)
    // Esto arrojará un 404 Not Found si el cliente no existe.
    await this.clientesService.findOne(clienteId);

    // 2. Buscar sus reservas
    return this.reservaRepository.find({
      where: {
        cliente: { id: clienteId },
      },
      relations: ['mesa'], // Ya sabemos el cliente, solo cargamos la mesa
      order: {
        fecha_hora: 'DESC', // Mostrar las más recientes primero
      },
    });
  }
}