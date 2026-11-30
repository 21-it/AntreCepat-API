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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { StallsService } from './stalls.service.js';
import { CreateStallDto } from './dto/create-stall.dto.js';
import { UpdateStallDto } from './dto/update-stall.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../common/enums/index.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';

@ApiTags('Stalls')
@Controller('stalls')
export class StallsController {
  constructor(private readonly stallsService: StallsService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua lapak kantin' })
  @ApiQuery({ name: 'isOpen', required: false, type: Boolean })
  findAll(@Query('isOpen') isOpen?: string) {
    const parsedIsOpen =
      isOpen === undefined ? undefined : isOpen === 'true';
    return this.stallsService.findAll(parsedIsOpen);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail lapak beserta daftar menunya' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.stallsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buat profil lapak baru (khusus MERCHANT)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateStallDto) {
    return this.stallsService.create(user.id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update info atau status buka/tutup lapak' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateStallDto,
  ) {
    return this.stallsService.update(id, user, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus lapak' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.stallsService.remove(id, user);
  }
}
