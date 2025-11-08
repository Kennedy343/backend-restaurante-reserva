import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity';
import { Mesa } from '../../mesas/entities/mesa.entity';

// Definimos los estados válidos para una reserva
export enum EstadoReserva {
  PENDIENTE = 'pendiente',
  CONFIRMADA = 'confirmada',
  CANCELADA = 'cancelada',
  COMPLETADA = 'completada',
}

@Entity('reservas') // Nombre de la tabla en PostgreSQL
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  // --- Relación con Clientes ---
  @ManyToOne(() => Cliente, (cliente) => cliente.reservas, { nullable: false })
  @JoinColumn({ name: 'cliente_id' }) // Esta será la columna en la BD
  cliente: Cliente;

  // --- Relación con Mesas ---
  @ManyToOne(() => Mesa, (mesa) => mesa.reservas, { nullable: false })
  @JoinColumn({ name: 'mesa_id' }) // Esta será la columna en la BD
  mesa: Mesa;

  @Column({ type: 'timestamp', nullable: false })
  fecha_hora: Date; // Formato ISO: "2025-11-10T19:00:00.000Z"

  @Column({ type: 'int', nullable: false })
  numero_personas: number;

  @Column({
    type: 'enum',
    enum: EstadoReserva,
    default: EstadoReserva.PENDIENTE,
  })
  estado: EstadoReserva;

  // --- ¡ESTA ES LA CORRECCIÓN! ---
  // Le decimos a TypeScript que 'notas' puede ser string O null.
  @Column({ type: 'text', nullable: true })
  notas: string | null;
}
