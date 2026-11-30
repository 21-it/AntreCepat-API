import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { StallsModule } from './stalls/stalls.module.js';
import { MenusModule } from './menus/menus.module.js';
import { OrdersModule } from './orders/orders.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        autoLoadEntities: true, // Otomatis memuat semua entity yang terdaftar di forFeature module
        synchronize: true, // Otomatis sinkronkan entity ke tabel (khusus development)
        ssl: {
          rejectUnauthorized: false, // Wajib untuk koneksi PostgreSQL cloud seperti Supabase
        },
      }),
    }),

    // Feature Modules
    AuthModule,
    UsersModule,
    StallsModule,
    MenusModule,
    OrdersModule,
  ],
})
export class AppModule {}
