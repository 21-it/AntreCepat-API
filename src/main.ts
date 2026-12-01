import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Aktifkan CORS agar frontend di semester genap bisa mengakses API
  app.enableCors({
      origin: process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(',').map((u) => u.trim())
        : true,
      credentials: true,
    });

  // Validasi DTO otomatis di semua endpoint
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Membuang properti asing yang tidak ada di DTO
      forbidNonWhitelisted: true, // Lempar error 400 jika ada properti asing
      transform: true, // Otomatis konversi tipe data (misal string query ke number)
    }),
  );

  // Konfigurasi Dokumentasi Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('AntreCepat API')
    .setDescription('REST API Pre-Order Kantin Sekolah menggunakan NestJS & Supabase')
    .setVersion('1.0')
    .addBearerAuth() // Menambahkan tombol Authorize (JWT) di halaman Swagger
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Server berjalan di http://localhost:${port}`);
  console.log(`Swagger UI tersedia di http://localhost:${port}/api/docs`);
}
bootstrap();
