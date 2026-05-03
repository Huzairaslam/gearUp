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
import { CreatePartDto } from './dto/create-part.dto';
import { UpdatePartDto } from './dto/update-part.dto';
import { PartsService } from './parts.service';

@ApiTags('admin-parts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/parts')
export class AdminPartsController {
  constructor(private readonly parts: PartsService) {}

  @Get()
  @ApiOperation({ summary: 'List parts' })
  findAll() {
    return this.parts.findAllAdmin();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get part' })
  findOne(@Param('id') id: string) {
    return this.parts.findOneAdmin(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create part' })
  create(@Body() dto: CreatePartDto) {
    return this.parts.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update part' })
  update(@Param('id') id: string, @Body() dto: UpdatePartDto) {
    return this.parts.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete part' })
  remove(@Param('id') id: string) {
    return this.parts.remove(id);
  }
}
