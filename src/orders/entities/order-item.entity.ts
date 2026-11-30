import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { Order } from './order.entity.js';
import type { Menu } from '../../menus/entities/menu.entity.js';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @Column({ name: 'menu_id' })
  menuId: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'int', name: 'unit_price' })
  unitPrice: number;

  @ManyToOne('Order', (order: Order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @ManyToOne('Menu', (menu: Menu) => menu.orderItems, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'menu_id' })
  menu: Menu;
}
