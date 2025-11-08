import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMesaDto } from './dto/create-mesa.dto';
import { UpdateMesaDto } from './dto/update-mesa.dto';
import { Mesa } from './entities/mesa.entity';

@Injectable()
export class MesasService {
  // Inyectamos el repositorio de la entidad Mesa
  constructor(
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
  ) {}

  async create(createMesaDto: CreateMesaDto): Promise<Mesa> {
    const nuevaMesa = this.mesaRepository.create(createMesaDto);
    return this.mesaRepository.save(nuevaMesa);
  }

  async findAll(): Promise<Mesa[]> {
    return this.mesaRepository.find();
  }

  async findOne(id: number): Promise<Mesa> {
    const mesa = await this.mesaRepository.findOneBy({ id });
    if (!mesa) {
      throw new NotFoundException(`Mesa con ID ${id} no encontrada`);
    }
    return mesa;
  }

  async update(id: number, updateMesaDto: UpdateMesaDto): Promise<Mesa> {
    // Usamos preload para obtener la entidad existente y aplicarle los cambios
    const mesa = await this.mesaRepository.preload({
      id: id,
      ...updateMesaDto,
    });

    if (!mesa) {
      throw new NotFoundException(`Mesa con ID ${id} no encontrada`);
    }
    
    // Guardamos la entidad actualizada
    return this.mesaRepository.save(mesa);
  }

  async remove(id: number): Promise<{ message: string }> {
    const mesa = await this.findOne(id); // Reutilizamos findOne para el chequeo de 404
    await this.mesaRepository.remove(mesa);
    return { message: `Mesa con ID ${id} eliminada correctamente` };
  }
}