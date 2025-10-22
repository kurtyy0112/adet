import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { PositionsService } from './position.service';

// Controller to handle HTTP requests for /positions route
@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  // GET /positions - get all positions
  @Get()
  findAll() {
    return this.positionsService.findAll();
  }

  // GET /positions/:id - get position by id
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.positionsService.findOne(Number(id));
  }

  // POST /positions - create a new position
  // The body contains position_code, position_name, and position_id
  @Post()
  async create(
    @Body()
    body: {
      position_code: string;
      position_name: string;
    },
  ) {
    return this.positionsService.create(
      body.position_code,
      body.position_name,
    );
  }

  // PUT /positions/:id - update position data
  @Put(':id')
  update(@Param('id') id: number, @Body() data: any) {
    return this.positionsService.update(Number(id), data);
  }

  // DELETE /positions/:id - delete position by id
  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.positionsService.remove(Number(id));
  }
}
