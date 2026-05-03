import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { RepairServicesService } from './repair-services.service';

@ApiTags('admin-services')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/services')
export class AdminRepairServicesController {
  constructor(private readonly services: RepairServicesService) {}

  @Get()
  @ApiOperation({ summary: 'List services' })
  findAll() {
    return this.services.findAllAdmin();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get service' })
  findOne(@Param('id') id: string) {
    return this.services.findOneAdmin(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create service' })
  create(@Body() dto: CreateServiceDto) {
    return this.services.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update service' })
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.services.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete service' })
  remove(@Param('id') id: string) {
    return this.services.remove(id);
  }
}
