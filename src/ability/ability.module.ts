import { Module } from '@nestjs/common';
import { CaslAbilityFactory } from './casl-ability.factory';

@Module({
  providers: [CaslAbilityFactory],
  exports: [CaslAbilityFactory], // Exportamos la factoría para que los Guardias (RolesGuard) puedan usarla
})
export class AbilityModule {}