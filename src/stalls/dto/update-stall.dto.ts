import { PartialType } from '@nestjs/swagger';
import { CreateStallDto } from './create-stall.dto.js';

export class UpdateStallDto extends PartialType(CreateStallDto) {}
