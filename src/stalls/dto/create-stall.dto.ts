import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateStallDto {
  @ApiProperty({ example: 'Kantin Bu Budi' })
  @IsString()
  @IsNotEmpty({ message: 'Nama lapak wajib diisi' })
  name: string;

  @ApiPropertyOptional({ example: 'Aneka nasi goreng dan minuman dingin' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;

  @ApiPropertyOptional({
    description: 'UUID akun MERCHANT pemilik lapak (diisi oleh ADMIN)',
  })
  @IsOptional()
  @IsUUID('4', { message: 'merchantId harus berupa UUID yang valid' })
  merchantId?: string;
}
