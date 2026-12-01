import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Stall } from '../../stalls/entities/stall.entity.js';
import { Order } from '../../orders/entities/order.entity.js';

export enum UserRole {
  ADMIN = 'ADMIN',
  MERCHANT = 'MERCHANT',
  STUDENT = 'STUDENT',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, unique: true })
  email: string;

  // select: false mencegah hash password ikut terkirim saat query biasa
  @Column({ select: false })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.STUDENT,
  })
  role: UserRole;

  @Column({ name: 'class_name', type: 'varchar', length: 30, nullable: true })
  className: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relasi: 1 Merchant punya 1 Lapak
  @OneToOne(() => Stall, (stall) => stall.owner)
  stall: Stall;

  // Relasi: 1 Siswa bisa membuat banyak Pesanan
  @OneToMany('Order', (order: Order) => order.user)
  orders: Order[];
}
