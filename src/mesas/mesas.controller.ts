import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseIntPipe,
  } from '@nestjs/common';
  import { MesasService } from './mesas.service';
  import { CreateMesaDto } from './dto/create-mesa.dto';
  import { UpdateMesaDto } from './dto/update-mesa.dto';
  
  @Controller('mesas') // Ruta base: /api/v1/mesas
  export class MesasController {
    constructor(private readonly mesasService: MesasService) {}
  
    @Post()
    create(@Body() createMesaDto: CreateMesaDto) {
      return this.mesasService.create(createMesaDto);
    }
  
    @Get()
    findAll() {
      return this.mesasService.findAll();
    }
  
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
      // ParseIntPipe valida y transforma el 'id' de string a number
      return this.mesasService.findOne(id);
    }
  
    @Patch(':id')
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateMesaDto: UpdateMesaDto,
    ) {
      return this.mesasService.update(id, updateMesaDto);
    }
  
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.mesasService.remove(id);
    }
  }