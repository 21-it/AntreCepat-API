import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StallsService } from './stalls.service.js';
import { CreateStallDto } from './dto/create-stall.dto.js';
import { UpdateStallDto } from './dto/update-stall.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { UserRole } from '../common/enums/index.js';

@ApiTags('Stalls')
@Controller('stalls')
export class StallsController {
  constructor(private readonly stallsService: StallsService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua lapak' })
  findAll() {
    return this.stallsService.findAll();
  }

  @Get('my')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  @ApiOperation({ summary: 'Ambil profil lapak milik MERCHANT yang sedang login' })
  async findMyStall(@CurrentUser() user: AuthUser) {
    const stalls = await this.stallsService.findAll();
    return stalls.find(
      (stall) =>
        (stall as unknown as { merchantId?: string }).merchantId === user.id,
    ) ?? null;
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Buat lapak baru (MERCHANT atau ADMIN)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateStallDto) {
    return this.stallsService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Perbarui data atau status buka/tutup lapak' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStallDto,
  ) {
    return this.stallsService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Hapus lapak (khusus ADMIN)' })
  remove(@Param('id') id: string) {
    return this.stallsService.remove(id);
  }
}
