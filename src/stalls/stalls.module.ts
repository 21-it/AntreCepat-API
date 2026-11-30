import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stall } from './entities/stall.entity.js';
import { StallsService } from './stalls.service.js';
import { StallsController } from './stalls.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Stall])],
  controllers: [StallsController],
  providers: [StallsService],
  exports: [StallsService, TypeOrmModule],
})
export class StallsModule {}
