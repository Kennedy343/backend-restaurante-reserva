import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
// Importaremos 'Reserva' cuando exista
// import { Reserva } from '../../reservas/entities/reserva.entity';

@Entity('clientes') // Nombre de la tabla en PostgreSQL
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  nombre: string;

  @Column({ type: 'varchar', length: 20, nullable: false, unique: true })
  telefono: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  // --- Relación ---
  // Descomentar cuando creemos la entidad 'Reserva'
  // @OneToMany(() => Reserva, (reserva) => reserva.cliente)
  // reservas: Reserva[];
}