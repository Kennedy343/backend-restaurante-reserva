import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
// Extiende el AuthGuard de NestJS, especificando la estrategia 'jwt'
// que definimos anteriormente en jwt.strategy.ts
export class JwtAuthGuard extends AuthGuard('jwt') {}