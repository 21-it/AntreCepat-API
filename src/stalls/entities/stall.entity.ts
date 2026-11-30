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
import type { User } from '../../users/entities/user.entity.js';
import type { Menu } from '../../menus/entities/menu.entity.js';
import type { Order } from '../../orders/entities/order.entity.js';

@Entity('stalls')
export class Stall {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl: string | null;

  @Column({ name: 'is_open', default: true })
  isOpen: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Gunakan string 'User' dengan import type
  @ManyToOne('User', (user: User) => user.stall, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  // Gunakan string 'Menu' dengan import type
  @OneToMany('Menu', (menu: Menu) => menu.stall, { cascade: true })
  menus: Menu[];

  // Gunakan string 'Order' dengan import type
  @OneToMany('Order', (order: Order) => order.stall)
  orders: Order[];
}
