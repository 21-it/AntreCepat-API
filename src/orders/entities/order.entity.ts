import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { OrderStatus, PickupSlot } from '../../common/enums/index.js';
import { OrderItem } from './order-item.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import type { Stall } from '../../stalls/entities/stall.entity.js';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'stall_id' })
  stallId: string;

  @Column({
    name: 'pickup_slot',
    type: 'enum',
    enum: PickupSlot,
  })
  pickupSlot: PickupSlot;

  @Column({ name: 'total_price', type: 'int' })
  totalPrice: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne('User', (user: User) => user.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne('Stall', (stall: Stall) => stall.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stall_id' })
  stall: Stall;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
}
