import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoriesService } from '../categories/categories.service';
import { QueryPartsDto } from '../parts/dto/query-parts.dto';
import { PartsService } from '../parts/parts.service';
import { RepairServicesService } from '../repair-services/repair-services.service';

@ApiTags('shop')
@Controller('shop')
export class ShopController {
  constructor(
    private readonly categoriesSvc: CategoriesService,
    private readonly partsSvc: PartsService,
    private readonly servicesSvc: RepairServicesService,
  ) {}

  @Get('categories')
  @ApiOperation({ summary: 'Active categories for storefront' })
  listCategories() {
    return this.categoriesSvc.findAllPublic();
  }

  @Get('parts')
  @ApiOperation({ summary: 'Paginated parts with filters' })
  listParts(@Query() q: QueryPartsDto) {
    return this.partsSvc.findPublic(q);
  }

  @Get('parts/:id')
  @ApiOperation({ summary: 'Part detail (in-stock, active category)' })
  getPart(@Param('id') id: string) {
    return this.partsSvc.findOnePublic(id);
  }

  @Get('services')
  @ApiOperation({ summary: 'Available services for booking' })
  listServices() {
    return this.servicesSvc.findAllPublic();
  }
}
