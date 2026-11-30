import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import type { Stall } from '../../stalls/entities/stall.entity.js';
import { OrderItem } from '../../orders/entities/order-item.entity.js';

@Entity('menus')
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'stall_id' })
  stallId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int' })
  price: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Gunakan string 'Stall' pada dekorator relasinya
  @ManyToOne('Stall', (stall: Stall) => stall.menus, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stall_id' })
  stall: Stall;

  @OneToMany(() => OrderItem, (item) => item.menu)
  orderItems: OrderItem[];
}
