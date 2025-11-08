import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { Exclude } from 'class-transformer';

// Definimos los roles que puede tener un usuario
export enum Rol {
  ADMIN = 'admin', // Puede hacer todo
  STAFF = 'staff', // Puede gestionar reservas (en el futuro)
}

@Entity('usuarios') // Nombre de la tabla en la BD
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  email: string;

  @Column({ type: 'varchar', nullable: false })
  @Exclude() // <-- ¡IMPORTANTE! Excluye este campo de las respuestas JSON
  password: string; // Esta será la contraseña encriptada (hash)

  @Column({
    type: 'enum',
    enum: Rol,
    default: Rol.STAFF,
  })
  rol: Rol;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
