import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module.js';
// Sesuaikan path import dengan struktur folder project-mu
import { User, UserRole } from '../users/entities/user.entity.js';
import { Stall } from '../stalls/entities/stall.entity.js';
import { Menu } from '../menus/entities/menu.entity.js';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  const userRepo = dataSource.getRepository(User);
  const stallRepo = dataSource.getRepository(Stall);
  const menuRepo = dataSource.getRepository(Menu);

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed Users (cek dulu biar tidak bentrok dengan data lama)
  const usersToSeed = [
    {
      name: 'Admin AntreCepat',
      email: 'admin@antrecepat.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
    {
      name: 'Student 1',
      email: 'student1@antrecepat.com', // Samakan dengan email yg sudah kamu daftar jika ingin di-skip
      password: hashedPassword,
      role: UserRole.STUDENT,
    },
    {
      name: 'Merchant 1',
      email: 'merchant1@antrecepat.com',
      password: hashedPassword,
      role: UserRole.MERCHANT,
    },
  ];

  for (const u of usersToSeed) {
    const exists = await userRepo.findOneBy({ email: u.email });
    if (!exists) {
      await userRepo.save(userRepo.create(u));
      console.log(`Created user: ${u.email}`);
    } else {
      console.log(`Skipped (sudah ada): ${u.email}`);
    }
  }

  // Ambil merchant 1 (baik yg lama maupun yg baru dibuat) untuk relasi Stall
  const merchant = await userRepo.findOneBy({ email: 'merchant1@antrecepat.com' });

  if (merchant) {
    // 2. Seed Stall milik Merchant 1
    let stall = await stallRepo.findOneBy({ name: 'Kantin Bu Budi' });
    if (!stall) {
      const stallData = {
        name: 'Kantin Bu Budi',
        description: 'Aneka nasi campur dan lalapan cepat saji',
        isOpen: true,
      };
      const merchantRelation = dataSource
        .getMetadata(Stall)
        .relations.find((relation) => relation.inverseEntityMetadata.target === User);

      if (merchantRelation) {
        Object.assign(stallData, { [merchantRelation.propertyName]: merchant });
      }

      stall = await stallRepo.save(stallRepo.create(stallData));
      console.log(`Created stall: ${stall.name}`);
    }

    // 3. Seed Menu untuk Stall tersebut
    const menusToSeed = [
      { name: 'Nasi Ayam Geprek', price: 15000, isAvailable: true, stall },
      { name: 'Es Teh Manis', price: 4000, isAvailable: true, stall },
    ];

    for (const m of menusToSeed) {
      const exists = await menuRepo.findOneBy({
        name: m.name,
        stall: { id: stall.id },
      });
      if (!exists) {
        await menuRepo.save(menuRepo.create(m));
        console.log(`Created menu: ${m.name}`);
      }
    }
  }

  console.log('Seeding selesai!');
  await app.close();
}

runSeed().catch((err) => {
  console.error('Seeding gagal:', err);
  process.exit(1);
});
