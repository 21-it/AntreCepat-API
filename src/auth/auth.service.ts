import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { UserRole } from '../common/enums/index.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: dto.role ?? UserRole.STUDENT,
      className: dto.className ?? null,
    });

    const accessToken = this.generateToken(user.id, user.email, user.role);
    const { password: _, ...safeUser } = user;

    return {
      message: 'Registrasi berhasil',
      accessToken,
      user: safeUser,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = this.generateToken(user.id, user.email, user.role);
    const { password: _, ...safeUser } = user;

    return {
      message: 'Login berhasil',
      accessToken,
      user: safeUser,
    };
  }

  async getProfile(userId: string) {
    return this.usersService.findById(userId);
  }

  private generateToken(userId: string, email: string, role: UserRole) {
    return this.jwtService.sign({ sub: userId, email, role });
  }
}
