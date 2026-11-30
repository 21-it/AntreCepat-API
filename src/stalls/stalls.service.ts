import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stall } from './entities/stall.entity.js';
import { CreateStallDto } from './dto/create-stall.dto.js';
import { UpdateStallDto } from './dto/update-stall.dto.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';
import { UserRole } from '../common/enums/index.js';

@Injectable()
export class StallsService {
  constructor(
    @InjectRepository(Stall)
    private readonly stallRepo: Repository<Stall>,
  ) {}

  async create(ownerId: string, dto: CreateStallDto): Promise<Stall> {
    const existing = await this.stallRepo.findOne({ where: { ownerId } });
    if (existing) {
      throw new ConflictException('Merchant hanya boleh memiliki satu lapak');
    }

    const stall = this.stallRepo.create({
      ...dto,
      ownerId,
    });
    return this.stallRepo.save(stall);
  }

  async findAll(isOpen?: boolean): Promise<Stall[]> {
    const where = isOpen !== undefined ? { isOpen } : {};
    return this.stallRepo.find({
      where,
      relations: {owner: true},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Stall> {
    const stall = await this.stallRepo.findOne({
      where: { id },
      relations: {owner: true, menus: true},
    });
    if (!stall) {
      throw new NotFoundException('Lapak kantin tidak ditemukan');
    }
    return stall;
  }

  async findByOwner(ownerId: string): Promise<Stall | null> {
    return this.stallRepo.findOne({ where: { ownerId } });
  }

  async update(id: string, user: AuthUser, dto: UpdateStallDto): Promise<Stall> {
    const stall = await this.findOne(id);
    if (stall.ownerId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Anda bukan pemilik lapak ini');
    }

    Object.assign(stall, dto);
    return this.stallRepo.save(stall);
  }

  async remove(id: string, user: AuthUser) {
    const stall = await this.findOne(id);
    if (stall.ownerId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Anda bukan pemilik lapak ini');
    }

    await this.stallRepo.remove(stall);
    return { message: 'Lapak berhasil dihapus' };
  }
}
