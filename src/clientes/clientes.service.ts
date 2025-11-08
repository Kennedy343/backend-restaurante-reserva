import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async create(createClienteDto: CreateClienteDto): Promise<Cliente> {
    try {
      const nuevoCliente = this.clienteRepository.create(createClienteDto);
      return await this.clienteRepository.save(nuevoCliente);
    } catch (error) {
      // Manejar error de constraint UNIQUE (ej. teléfono duplicado)
      if (error.code === '23505') {
        throw new ConflictException(
          `Ya existe un cliente con el teléfono ${createClienteDto.telefono}`,
        );
      }
      console.error(error);
      throw new InternalServerErrorException('Error al crear el cliente');
    }
  }

  async findAll(): Promise<Cliente[]> {
    return this.clienteRepository.find();
  }

  async findOne(id: number): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOneBy({ id });
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    return cliente;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente> {
    const cliente = await this.clienteRepository.preload({
      id: id,
      ...updateClienteDto,
    });

    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }

    try {
      return await this.clienteRepository.save(cliente);
    } catch (error) {
      // Manejar error de constraint UNIQUE (ej. teléfono duplicado)
      if (error.code === '23505') {
        throw new ConflictException(
          `Ya existe un cliente con el teléfono ${updateClienteDto.telefono}`,
        );
      }
      console.error(error);
      throw new InternalServerErrorException('Error al actualizar el cliente');
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const cliente = await this.findOne(id); // Reutilizamos findOne para el chequeo de 404
    await this.clienteRepository.remove(cliente);
    return { message: `Cliente con ID ${id} eliminado correctamente` };
  }
}