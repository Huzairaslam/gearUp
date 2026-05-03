import { Module } from '@nestjs/common';
import { AdminCategoriesController } from './admin-categories.controller';
import { CategoriesService } from './categories.service';

@Module({
  providers: [CategoriesService],
  controllers: [AdminCategoriesController],
  exports: [CategoriesService],
})
export class CategoriesModule {}
