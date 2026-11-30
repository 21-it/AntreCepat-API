import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { OrderStatus } from '../../common/enums/index.js';

export class UpdateOrderStatusDto {
  @ApiProperty({
    enum: [OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.COMPLETED],
    example: OrderStatus.PREPARING,
  })
  @IsEnum([OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.COMPLETED], {
    message: 'Status hanya boleh diubah ke PREPARING, READY, atau COMPLETED',
  })
  status: OrderStatus;
}
