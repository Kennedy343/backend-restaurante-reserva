import {
  Ability,
  AbilityBuilder,
  AbilityClass,
  InferSubjects,
  ExtractSubjectType,
} from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { Usuario, Rol } from '../usuarios/entities/usuario.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Reserva } from '../reservas/entities/reserva.entity';
import { Configuracion } from '../configuracion/entities/configuracion.entity';

// Define los Sujetos
type Subjects = InferSubjects<typeof Mesa | typeof Reserva | typeof Usuario | typeof Configuracion> | 'all';
type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
export type AppAbility = Ability<[Actions, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: Omit<Usuario, 'password'>) {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
      Ability as AbilityClass<AppAbility>,
    );

    // --- REGLAS DE AUTORIZACIÓN ---

    // 1. Permisos para STAFF (Solo los mínimos operativos)
    if (user.rol === Rol.STAFF) {
      // SOLO puede crear y leer Reservas y Mesas
      can(['create', 'read'], [Reserva, Mesa]);
      // Puede actualizar SU PROPIO usuario
      can('update', Usuario, { id: user.id });
    }
    
    // 2. Permisos para ADMIN (La regla más amplia)
    if (user.rol === Rol.ADMIN) {
      // ADMIN puede TODO
      can('manage', 'all');
    }
    
    // 3. Reglas Negativas (Restricciones al STAFF)
    if (user.rol === Rol.STAFF) {
        // Bloqueo de GESTIÓN: Niega el acceso a la configuración y gestión de otros usuarios.
        cannot('manage', [Usuario, Configuracion, Mesa]).because('Acción reservada para Administrador');
        // Bloqueo de ELIMINACIÓN: Niega el delete en general.
        cannot('delete', 'all');
    }

    return build({
      detectSubjectType: (object) =>
        object.constructor as ExtractSubjectType<Subjects>,
    });
  }
}