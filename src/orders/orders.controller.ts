import {
  Body,
  Controller,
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
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { OrderStatus, PickupSlot, UserRole } from '../common/enums/index.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Buat pre-order baru (khusus STUDENT)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(user.id, dto);
  }

  @Get()
  @Roles(UserRole.STUDENT, UserRole.MERCHANT, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Lihat pesanan (STUDENT: riwayat sendiri, MERCHANT: pesanan masuk)',
  })
  @ApiQuery({ name: 'slot', required: false, enum: PickupSlot })
  @ApiQuery({ name: 'status', required: false, enum: OrderStatus })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('slot') slot?: PickupSlot,
    @Query('status') status?: OrderStatus,
  ) {
    return this.ordersService.findAll(user, { slot, status });
  }

  @Get(':id')
  @Roles(UserRole.STUDENT, UserRole.MERCHANT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Detail satu pesanan beserta rincian item' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.findOne(id, user);
  }

  @Patch(':id/status')
    @Roles(UserRole.MERCHANT, UserRole.ADMIN)
    @ApiOperation({
      summary: 'Ubah status pesanan: PREPARING -> READY -> COMPLETED (MERCHANT / ADMIN)',
    })
    updateStatus(
      @Param('id', ParseUUIDPipe) id: string,
      @CurrentUser() user: AuthUser,
      @Body() dto: UpdateOrderStatusDto,
    ) {
      return this.ordersService.updateStatus(id, user, dto.status);
    }

  @Patch(':id/cancel')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Batalkan pesanan yang masih PENDING & kembalikan stok (STUDENT)',
  })
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.cancel(id, user.id);
  }
}
