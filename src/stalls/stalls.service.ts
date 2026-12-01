import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsOrder, FindOptionsRelations, Repository } from 'typeorm';
import { Stall } from './entities/stall.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../common/enums/index.js';
import { CreateStallDto } from './dto/create-stall.dto.js';
import { UpdateStallDto } from './dto/update-stall.dto.js';

type StallRecord = Stall & Record<string, unknown>;

@Injectable()
export class StallsService {
  private readonly logger = new Logger(StallsService.name);

  constructor(
    @InjectRepository(Stall)
    private readonly stallRepo: Repository<Stall>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private getOwnerRelationName(): string | null {
    const relationNames = this.stallRepo.metadata.relations.map(
      (rel) => rel.propertyName,
    );
    return (
      relationNames.find((name) =>
        ['merchant', 'owner', 'user'].includes(name),
      ) ?? null
    );
  }

  private getSafeOrder(): FindOptionsOrder<Stall> {
    const columnNames = this.stallRepo.metadata.columns.map(
      (col) => col.propertyName,
    );
    if (columnNames.includes('createdAt')) {
      return { createdAt: 'DESC' } as FindOptionsOrder<Stall>;
    }
    if (columnNames.includes('name')) {
      return { name: 'ASC' } as FindOptionsOrder<Stall>;
    }
    if (columnNames.includes('id')) {
      return { id: 'DESC' } as FindOptionsOrder<Stall>;
    }
    return {};
  }

  private getOwnerRelations(): FindOptionsRelations<Stall> {
    const ownerRelation = this.getOwnerRelationName();
    return ownerRelation
      ? ({ [ownerRelation]: true } as FindOptionsRelations<Stall>)
      : {};
  }

  private sanitizeStall(stall: Stall) {
    const plain: Record<string, unknown> = { ...stall };

    for (const relName of ['merchant', 'owner', 'user']) {
      const relObj = plain[relName];
      if (relObj && typeof relObj === 'object') {
        const safeUser = { ...(relObj as Record<string, unknown>) };
        delete safeUser.password;
        plain[relName] = safeUser;
      }
    }

    return plain;
  }

  async findAll() {
    try {
      const ownerRelation = this.getOwnerRelationName();
      const stalls = await this.stallRepo.find({
        relations: this.getOwnerRelations(),
        order: this.getSafeOrder(),
      });

      return stalls.map((stall) => this.sanitizeStall(stall));
    } catch (error) {
      this.logger.error(
        'Gagal memuat daftar lapak di StallsService.findAll()',
        error instanceof Error ? error.stack : String(error),
      );
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Gagal memuat data lapak',
      );
    }
  }

  async findOne(id: string) {
    try {
      const ownerRelation = this.getOwnerRelationName();
      const stall = await this.stallRepo.findOne({
        where: { id },
        relations: this.getOwnerRelations(),
      });

      if (!stall) {
        throw new NotFoundException('Lapak tidak ditemukan');
      }

      return this.sanitizeStall(stall);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(
        `Gagal memuat detail lapak id=${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Gagal memuat detail lapak',
      );
    }
  }

  async create(dto: CreateStallDto) {
    const ownerRelation = this.getOwnerRelationName();
    const merchantId =
      dto.merchantId !== undefined && dto.merchantId !== null
        ? String(dto.merchantId).trim()
        : '';

    let merchant: User | undefined;

    if (merchantId) {
      const foundUser = await this.userRepo.findOneBy({ id: merchantId });
      if (!foundUser) {
        throw new NotFoundException('Akun merchant tidak ditemukan');
      }
      if (foundUser.role !== UserRole.MERCHANT) {
        throw new BadRequestException('Pengguna yang dipilih bukan MERCHANT');
      }

      if (ownerRelation) {
        const existingStall = await this.stallRepo
          .createQueryBuilder('stall')
          .innerJoin(`stall.${ownerRelation}`, 'owner')
          .where('owner.id = :merchantId', { merchantId })
          .getOne();

        if (existingStall) {
          throw new ConflictException(
            `Merchant ini sudah memiliki lapak "${existingStall.name}"`,
          );
        }
      }

      merchant = foundUser;
    }

    const payload: Record<string, unknown> = {
      name: dto.name,
      description: dto.description,
      isOpen: dto.isOpen ?? true,
    };

    if (merchant && ownerRelation) {
      payload[ownerRelation] = merchant;
    }

    const stall = this.stallRepo.create(payload as Partial<Stall>);
    const saved = await this.stallRepo.save(stall);
    return this.sanitizeStall(saved);
  }

  async update(id: string, dto: UpdateStallDto) {
    const ownerRelation = this.getOwnerRelationName();
    const stall = (await this.stallRepo.findOne({
      where: { id },
      relations: this.getOwnerRelations(),
    })) as StallRecord | null;

    if (!stall) {
      throw new NotFoundException('Lapak tidak ditemukan');
    }

    const currentOwner = ownerRelation
      ? (stall[ownerRelation] as User | null | undefined)
      : undefined;

    if (dto.merchantId !== undefined && ownerRelation) {
      const nextMerchantId =
        dto.merchantId !== null ? String(dto.merchantId).trim() : '';

      if (nextMerchantId && nextMerchantId !== currentOwner?.id) {
        const foundUser = await this.userRepo.findOneBy({ id: nextMerchantId });
        if (!foundUser) {
          throw new NotFoundException('Akun merchant tidak ditemukan');
        }
        if (foundUser.role !== UserRole.MERCHANT) {
          throw new BadRequestException('Pengguna yang dipilih bukan MERCHANT');
        }

        const existingStall = await this.stallRepo
          .createQueryBuilder('stall')
          .innerJoin(`stall.${ownerRelation}`, 'owner')
          .where('owner.id = :merchantId', { merchantId: nextMerchantId })
          .andWhere('stall.id != :id', { id })
          .getOne();

        if (existingStall) {
          throw new ConflictException(
            `Merchant ini sudah memiliki lapak "${existingStall.name}"`,
          );
        }

        stall[ownerRelation] = foundUser;
      }
    }

    if (dto.name !== undefined) stall.name = dto.name;
    if (dto.description !== undefined) stall.description = dto.description;
    if (dto.isOpen !== undefined) stall.isOpen = dto.isOpen;

    const saved = await this.stallRepo.save(stall);
    return this.sanitizeStall(saved);
  }

  async remove(id: string) {
    const stall = await this.stallRepo.findOneBy({ id });
    if (!stall) {
      throw new NotFoundException('Lapak tidak ditemukan');
    }

    try {
      await this.stallRepo.remove(stall);
      return { message: 'Lapak berhasil dihapus' };
    } catch {
      throw new BadRequestException(
        'Lapak tidak dapat dihapus karena masih memiliki riwayat pesanan atau menu aktif',
      );
    }
  }
}
