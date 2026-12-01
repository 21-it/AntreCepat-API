import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stall } from './entities/stall.entity.js'; // atau .js tergantung setup Anda
import { User } from '../users/entities/user.entity.js'; // Import entity User
import { StallsController } from './stalls.controller.js';
import { StallsService } from './stalls.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Stall, User]), // Tambahkan User di sini agar UserRepository tersedia
  ],
  controllers: [StallsController],
  providers: [StallsService],
  exports: [StallsService],
})
export class StallsModule {}
