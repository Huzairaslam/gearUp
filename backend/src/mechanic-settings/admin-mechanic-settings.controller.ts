import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateMechanicSettingsDto } from './dto/update-mechanic-settings.dto';
import { MechanicSettingsService } from './mechanic-settings.service';

@ApiTags('admin-mechanic-settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/mechanic-settings')
export class AdminMechanicSettingsController {
  constructor(private readonly mechanics: MechanicSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get mechanic pool settings' })
  get() {
    return this.mechanics.getSingleton();
  }

  @Patch()
  @ApiOperation({ summary: 'Update mechanic pool settings' })
  patch(@Body() dto: UpdateMechanicSettingsDto) {
    return this.mechanics.update(dto);
  }
}
