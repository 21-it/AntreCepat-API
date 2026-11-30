import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/order.entity.js';
import { OrderItem } from './entities/order-item.entity.js';
import { Menu } from '../menus/entities/menu.entity.js';
import { Stall } from '../stalls/entities/stall.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderStatus, PickupSlot, UserRole } from '../common/enums/index.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  async create(userId: string, dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const stall = await manager.findOne(Stall, {
        where: { id: dto.stallId },
      });
      if (!stall) {
        throw new NotFoundException('Lapak kantin tidak ditemukan');
      }
      if (!stall.isOpen) {
        throw new BadRequestException('Lapak sedang tutup, tidak bisa memesan');
      }

      // Gabungkan item jika menuId yang sama dikirim lebih dari sekali
      const mergedQuantities = new Map<string, number>();
      for (const item of dto.items) {
        mergedQuantities.set(
          item.menuId,
          (mergedQuantities.get(item.menuId) ?? 0) + item.quantity,
        );
      }

      let totalPrice = 0;
      const orderItems: OrderItem[] = [];

      for (const [menuId, quantity] of mergedQuantities.entries()) {
        // Pessimistic lock mencegah race condition saat banyak siswa pesan bersamaan
        const menu = await manager.findOne(Menu, {
          where: { id: menuId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!menu) {
          throw new NotFoundException(`Menu ${menuId} tidak ditemukan`);
        }
        if (menu.stallId !== stall.id) {
          throw new BadRequestException(
            `Menu "${menu.name}" bukan berasal dari lapak yang dipilih`,
          );
        }
        if (!menu.isAvailable) {
          throw new BadRequestException(
            `Menu "${menu.name}" sedang tidak tersedia`,
          );
        }
        if (menu.stock < quantity) {
          throw new BadRequestException(
            `Stok "${menu.name}" tidak cukup (tersisa ${menu.stock})`,
          );
        }

        // Potong stok menu
        menu.stock -= quantity;
        await manager.save(Menu, menu);

        totalPrice += menu.price * quantity;
        orderItems.push(
          manager.create(OrderItem, {
            menuId: menu.id,
            quantity,
            unitPrice: menu.price,
          }),
        );
      }

      const order = manager.create(Order, {
        userId,
        stallId: stall.id,
        pickupSlot: dto.pickupSlot,
        notes: dto.notes ?? null,
        totalPrice,
        status: OrderStatus.PENDING,
        items: orderItems,
      });

      return manager.save(Order, order);
    });
  }

  async findAll(
    user: AuthUser,
    filters: { slot?: PickupSlot; status?: OrderStatus },
  ): Promise<Order[]> {
    const where: Record<string, any> = {};

    if (filters.slot) where.pickupSlot = filters.slot;
    if (filters.status) where.status = filters.status;

    if (user.role === UserRole.STUDENT) {
      where.userId = user.id;
    } else if (user.role === UserRole.MERCHANT) {
      const stall = await this.dataSource.manager.findOne(Stall, {
        where: { ownerId: user.id },
      });
      if (!stall) return [];
      where.stallId = stall.id;
    }

    return this.orderRepo.find({
      where,
      relations: {
        items: {
          menu: true,
        },
        stall: true,
        user: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user: AuthUser): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: {
        items: {
          menu: true,
        },
        stall: true,
        user: true,
      },
    });
    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    const isStudentOwner = order.userId === user.id;
    const isMerchantOwner = order.stall.ownerId === user.id;
    const isAdmin = user.role === UserRole.ADMIN;

    if (!isStudentOwner && !isMerchantOwner && !isAdmin) {
      throw new ForbiddenException('Anda tidak berhak melihat pesanan ini');
    }

    return order;
  }

  async updateStatus(
    id: string,
    merchantId: string,
    newStatus: OrderStatus,
  ): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: {stall: true},
    });
    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }
    if (order.stall.ownerId !== merchantId) {
      throw new ForbiddenException('Pesanan ini bukan milik lapak Anda');
    }

    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PREPARING],
      [OrderStatus.PREPARING]: [OrderStatus.READY],
      [OrderStatus.READY]: [OrderStatus.COMPLETED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    if (!allowedTransitions[order.status].includes(newStatus)) {
      throw new BadRequestException(
        `Tidak bisa mengubah status dari ${order.status} ke ${newStatus}`,
      );
    }

    order.status = newStatus;
    return this.orderRepo.save(order);
  }

  async cancel(id: string, studentId: string): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      // Tambahkan entity Order secara eksplisit pada manager.findOne
      const order = await manager.findOne(Order, {
        where: { id },
        relations: { items: true },
      });
      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }
      if (order.userId !== studentId) {
        throw new ForbiddenException('Anda tidak berhak membatalkan pesanan ini');
      }
      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException(
          'Pesanan hanya bisa dibatalkan saat status masih PENDING',
        );
      }

      // Kembalikan stok setiap item menu
      for (const item of order.items) {
        const menu = await manager.findOne(Menu, {
          where: { id: item.menuId },
          lock: { mode: 'pessimistic_write' },
        });
        if (menu) {
          menu.stock += item.quantity;
          await manager.save(Menu, menu);
        }
      }

      order.status = OrderStatus.CANCELLED;
      return manager.save(Order, order);
    });
  }
}
