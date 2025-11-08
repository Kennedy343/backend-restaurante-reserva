import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// Esta interfaz define la estructura del JSONB
export class HorarioDia {
  abierto: boolean;
  de: string; // Formato "HH:mm"
  a: string; // Formato "HH:mm"
}

@Entity('restaurante_config')
export class Configuracion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, default: 'Mi Restaurante' })
  nombre: string;

  /**
   * Almacena los horarios de apertura por día.
   * @example
   * {
   * "lunes": { "abierto": true, "de": "18:00", "a": "22:00" },
   * "martes": { "abierto": false, "de": "00:00", "a": "00:00" },
   * ...
   * }
   */
  @Column({ type: 'jsonb' })
  horarios: Record<string, HorarioDia>; // lunes, martes, etc.

  @Column({ type: 'int', default: 90 })
  intervalo_reservas_minutos: number; // Duración de una reserva (ej. 90 min)
}