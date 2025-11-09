import {
    Ability,
    AbilityBuilder,
    AbilityClass,
    InferSubjects,
    ExtractSubjectType,
    Subject as CaslSubject // Importamos Subject de CASL
  } from '@casl/ability';
  import { Injectable } from '@nestjs/common';
  import { Usuario, Rol } from '../../usuarios/entities/usuario.entity';
  import { Mesa } from '../../mesas/entities/mesa.entity';
  import { Reserva } from '../../reservas/entities/reserva.entity';
  import { Configuracion } from '../../configuracion/entities/configuracion.entity';
  
  // Define las Acciones
  type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
  
  // --- ¡LA CORRECCIÓN ESTÁ AQUÍ! ---
  // Usamos el tipo InferSubjects y el tipo literal 'all', que incluye el tipo string que da conflicto.
  type Subjects = InferSubjects<typeof Mesa | typeof Reserva | typeof Usuario | typeof Configuracion> | 'all';
  
  export type AppAbility = Ability<[Actions, Subjects]>;
  
  @Injectable()
  export class RolesGuard {
    createForUser(user: Omit<Usuario, 'password'>) {
      const { can, cannot, build } = new AbilityBuilder<AppAbility>(
        Ability as AbilityClass<AppAbility>,
      );
  
      // --- REGLAS DE AUTORIZACIÓN ---
      if (user.rol === Rol.STAFF || user.rol === Rol.ADMIN) {
        can(['create', 'read'], [Reserva, Mesa]);
        can('read', Configuracion);
        can('update', Usuario, { id: user.id });
      }
  
      if (user.rol === Rol.ADMIN) {
        can('manage', 'all');
      }
  
      if (user.rol === Rol.STAFF) {
          cannot('delete', 'all');
          cannot('manage', [Usuario, Configuracion]).because('Acción reservada para Administrador');
      }
  
      // El error de tipado se corrige aquí usando ExtractSubjectType
      return build({
        // Usamos CaslSubject como tipo base para la detección, esto resuelve el conflicto final.
        detectSubjectType: (object) =>
          object.constructor as ExtractSubjectType<Subjects>,
      });
    }
  }