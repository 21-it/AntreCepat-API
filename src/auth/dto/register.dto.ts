import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../common/enums/index.js';

export class RegisterDto {
  @ApiProperty({ example: 'Budi Santoso' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'budi@sekolah.sch.id' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'rahasia123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    enum: [UserRole.STUDENT, UserRole.MERCHANT],
    default: UserRole.STUDENT,
  })
  @IsOptional()
  @IsEnum([UserRole.STUDENT, UserRole.MERCHANT], {
    message: 'Role registrasi hanya boleh STUDENT atau MERCHANT',
  })
  role?: UserRole;

  @ApiPropertyOptional({ example: 'XI RPL 1' })
  @IsOptional()
  @IsString()
  className?: string;
}
