import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Menu } from './entities/menu.entity.js';
import { MenusService } from './menus.service.js';
import { MenusController } from './menus.controller.js';
import { StallsModule } from '../stalls/stalls.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Menu]), StallsModule],
  controllers: [MenusController],
  providers: [MenusService],
  exports: [MenusService, TypeOrmModule],
})
export class MenusModule {}
