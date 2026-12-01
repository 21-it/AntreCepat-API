import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  async findAll(role?: UserRole) {
    return this.userRepo.find({
      where: role ? { role } : {},
      select: { id: true, name: true, email: true, role: true }, // Jangan kirim kolom password
      order: { id: 'ASC' },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  // QueryBuilder dipakai karena kolom password memakai { select: false }
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: {stall: true},
    });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }
    return user;
  }

    async createByAdmin(data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) {
    const existing = await this.userRepo.findOneBy({ email: data.email });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    });

    const saved = await this.userRepo.save(user);
    const { password, ...safeUser } = saved;
    return safeUser;
  }

  async updateByAdmin(
    id: string,
    data: { name?: string; email?: string; password?: string; role?: UserRole },
  ) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    if (data.name !== undefined) user.name = data.name;
    if (data.email !== undefined) user.email = data.email;
    if (data.role !== undefined) user.role = data.role;
    if (data.password) {
      user.password = await bcrypt.hash(data.password, 10);
    }

    const saved = await this.userRepo.save(user);
    const { password, ...safeUser } = saved;
    return safeUser;
  }

  async remove(id: string) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }
    await this.userRepo.remove(user);
    return { message: 'Pengguna berhasil dihapus' };
  }
}
