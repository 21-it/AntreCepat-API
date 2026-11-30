import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { PickupSlot } from '../../common/enums/index.js';

export class CreateOrderItemDto {
  @ApiProperty({ example: 'uuid-menu-di-sini' })
  @IsUUID()
  menuId: string;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'uuid-stall-di-sini' })
  @IsUUID()
  stallId: string;

  @ApiProperty({ enum: PickupSlot, example: PickupSlot.BREAK_1 })
  @IsEnum(PickupSlot)
  pickupSlot: PickupSlot;

  @ApiPropertyOptional({ example: 'Tidak pakai sambal ya Bu' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
