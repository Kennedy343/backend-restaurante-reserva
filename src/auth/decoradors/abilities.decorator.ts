import { SetMetadata } from '@nestjs/common';
import { Subject as CaslSubject } from '@casl/ability'; // <-- ¡CORRECCIÓN APLICADA AQUÍ!
import { Mesa } from '../../mesas/entities/mesa.entity';
import { Reserva } from '../../reservas/entities/reserva.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Configuracion } from '../../configuracion/entities/configuracion.entity'; 

// Define las acciones que podemos chequear (esto es para tipado)
export type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';

// Define los sujetos (entidades) que podemos chequear
// Usamos 'CaslSubject' como tipo base para evitar conflicto con nuestro alias 'Subject'
export type Subject = typeof Mesa | typeof Reserva | typeof Usuario | typeof Configuracion | 'all' | CaslSubject;

// Interfaz que define la estructura del permiso que pasamos al decorador
export interface RequiredAbility {
  action: Action;
  subject: Subject;
}

// Clave usada por el Reflector en el RolesGuard para buscar los metadatos
export const CHECK_ABILITY = 'check_ability';

/**
 * Decorador para marcar un endpoint con los permisos requeridos por CASL.
 * @example
 * @CheckAbilities({ action: 'delete', subject: Mesa })
 */
export const CheckAbilities = (...requirements: RequiredAbility[]) =>
  SetMetadata(CHECK_ABILITY, requirements);