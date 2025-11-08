import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
// Importaremos 'Reserva' cuando exista
// import { Reserva } from '../../reservas/entities/reserva.entity';

@Entity('mesas') // Nombre de la tabla en PostgreSQL
export class Mesa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 10, nullable: false })
  numero: string;

  @Column({ type: 'int', nullable: false })
  capacidad: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ubicacion: string;

  // --- Relación ---
  // Descomentar cuando creemos la entidad 'Reserva'
  // @OneToMany(() => Reserva, (reserva) => reserva.mesa)
  // reservas: Reserva[];
}