import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity.js';
import { StallsService } from '../stalls/stalls.service.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepo: Repository<Menu>,
    private readonly stallsService: StallsService,
  ) {}

  async create(ownerId: string, dto: CreateMenuDto): Promise<Menu> {
    const stalls = await this.stallsService.findAll();
    const stall = stalls.find((item) => item.ownerId === ownerId);
    if (!stall) {
      throw new BadRequestException(
        'Buat profil lapak terlebih dahulu sebelum menambah menu',
      );
    }

    const menu: Menu = this.menuRepo.create({
      ...dto,
      stallId: String(stall.id),
    });
    return this.menuRepo.save(menu);
  }

  async findAll(stallId?: string, available?: boolean): Promise<Menu[]> {
    const where: Record<string, any> = {};
    if (stallId) where.stallId = stallId;
    if (available !== undefined) where.isAvailable = available;

    return this.menuRepo.find({
      where,
      relations: {stall: true},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Menu> {
    const menu = await this.menuRepo.findOne({
      where: { id },
      relations: {stall: true},
    });
    if (!menu) {
      throw new NotFoundException('Menu tidak ditemukan');
    }
    return menu;
  }

  async update(id: string, ownerId: string, dto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.findOne(id);
    if (menu.stall.ownerId !== ownerId) {
      throw new ForbiddenException('Anda tidak berhak mengubah menu lapak lain');
    }

    Object.assign(menu, dto);
    return this.menuRepo.save(menu);
  }

  async updateStock(id: string, ownerId: string, stock: number): Promise<Menu> {
    const menu = await this.findOne(id);
    if (menu.stall.ownerId !== ownerId) {
      throw new ForbiddenException('Anda tidak berhak mengubah stok menu ini');
    }

    menu.stock = stock;
    return this.menuRepo.save(menu);
  }

  async remove(id: string, ownerId: string) {
    const menu = await this.findOne(id);
    if (menu.stall.ownerId !== ownerId) {
      throw new ForbiddenException('Anda tidak berhak menghapus menu ini');
    }

    await this.menuRepo.remove(menu);
    return { message: 'Menu berhasil dihapus' };
  }
}
