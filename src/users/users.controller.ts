import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../common/enums/index.js';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua pengguna (khusus ADMIN)' })
  @ApiQuery({ name: 'role', required: false, enum: UserRole })
  findAll(@Query('role') role?: UserRole) {
    return this.usersService.findAll(role);
  }

  @Post()
  @ApiOperation({ summary: 'Tambah pengguna baru (khusus ADMIN)' })
  create(
    @Body()
    body: { name: string; email: string; password: string; role: UserRole },
  ) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Ubah data atau role pengguna (khusus ADMIN)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: { name?: string; email?: string; password?: string; role?: UserRole },
  ) {
    return (this.usersService as any).update(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus pengguna (khusus ADMIN)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return (this.usersService as any).remove(id);
  }
}
